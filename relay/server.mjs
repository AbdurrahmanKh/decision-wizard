// Decision Wizard relay: a remote, end-to-end encrypted "wizard-rounds folder".
//
// Agents push round files to a channel; paired wizards see the channel as a project folder: rounds open by
// themselves and answers save back into the round's file. The relay never sees a key: file names and contents
// arrive encrypted (AES-256-GCM, keys derived from the channel secret on each end), and a channel is guarded by a
// bearer token derived from the same secret, of which the relay keeps only a SHA-256 hash.
//
// API (all under /v1/c/:cid, Authorization: Bearer <token>):
//   PUT    /v1/c/:cid               register the channel (first call stores the token hash; later calls must match)
//   GET    /v1/c/:cid/files         list: [{ id, meta, ver, mtime, size }]; ?since=<seq>&wait=<s> long-polls;
//                                   with &brief=1 a channel that has not changed since <seq> answers { seq, same: true }
//   GET    /v1/c/:cid/f/:fid        file body (ETag = ver, X-Mtime, X-Meta); If-None-Match -> 304
//   PUT    /v1/c/:cid/f/:fid        write body (X-Meta = encrypted name; If-Match = ver for a conditional write)
//   DELETE /v1/c/:cid/f/:fid        remove a file
// Without a path under /v1/, files from PUBLIC_DIR are served (the wizard itself, when hosted here). With no
// PUBLIC_DIR the address itself shows one small page that says what this is. /healthz says which of the two it is
// (wizard: true or false), so a pairing link can point at a wizard that exists.
//
// Zero dependencies. Node 20 or later.

import http from "node:http";
import fs from "node:fs/promises";
import fss from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const PORT = parseInt(process.env.PORT || "8080", 10);
const DATA = path.resolve(process.env.DATA_DIR || "./data");
const PUBLIC = process.env.PUBLIC_DIR ? path.resolve(process.env.PUBLIC_DIR) : null;
const RETENTION_DAYS = parseFloat(process.env.RETENTION_DAYS || "30");
const MAX_FILE = parseInt(process.env.MAX_FILE_BYTES || String(12 * 1024 * 1024), 10); // ciphertext; the wizard reads files up to 8 MB
const MAX_FILES = parseInt(process.env.MAX_FILES_PER_CHANNEL || "500", 10);
const MAX_CHANNELS = parseInt(process.env.MAX_CHANNELS || "1000", 10);
// Storage caps, so a relay reachable by anyone can't be used to fill its disk.
const MAX_TOTAL = parseInt(process.env.MAX_TOTAL_BYTES || String(1024 * 1024 * 1024), 10);      // every channel together
const MAX_CHANNEL_BYTES = parseInt(process.env.MAX_CHANNEL_BYTES || String(100 * 1024 * 1024), 10); // one channel
const MAX_WAIT = 30;
// The public wizard, for the page a relay shows when it serves no wizard of its own.
const WIZARD_URL = (process.env.WIZARD_URL || "https://abdurrahmankh.github.io/decision-wizard/").replace(/\/+$/, "") + "/";

const ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
const META_RE = /^[A-Za-z0-9_-]{1,4096}$/;

// ---- Storage: DATA/<cid>/channel.json + DATA/<cid>/<fid>.bin, file metadata kept in channel.json -----------------
const channels = new Map(); // cid -> { tokenHash, seq, files: { fid: { meta, ver, mtime, size } }, touched }
const waiters = new Map();  // cid -> Set<fn>
let totalBytes = 0;         // stored file bytes across every channel
const channelBytes = (ch) => Object.values(ch.files).reduce((n, f) => n + f.size, 0);

async function loadAll() {
  await fs.mkdir(DATA, { recursive: true });
  for (const cid of await fs.readdir(DATA)) {
    if (!ID_RE.test(cid)) continue;
    try {
      const ch = JSON.parse(await fs.readFile(path.join(DATA, cid, "channel.json"), "utf8"));
      if (ch && ch.tokenHash && ch.files) { channels.set(cid, ch); totalBytes += channelBytes(ch); }
    } catch { /* half-written or foreign: skipped */ }
  }
}
async function saveChannel(cid, ch) {
  const dir = path.join(DATA, cid);
  await fs.mkdir(dir, { recursive: true });
  const tmp = path.join(dir, "channel.json." + crypto.randomBytes(4).toString("hex"));
  await fs.writeFile(tmp, JSON.stringify(ch));
  await fs.rename(tmp, path.join(dir, "channel.json"));
}
async function writeAtomic(file, buf) {
  const tmp = file + "." + crypto.randomBytes(4).toString("hex");
  await fs.writeFile(tmp, buf);
  await fs.rename(tmp, file);
}

// One write at a time per channel, so seq, versions and If-Match stay consistent.
const locks = new Map();
function withLock(cid, fn) {
  const prev = locks.get(cid) || Promise.resolve();
  const next = prev.then(fn, fn);
  locks.set(cid, next.then(() => {}, () => {}));
  return next;
}

function notify(cid) {
  const set = waiters.get(cid);
  if (!set) return;
  waiters.delete(cid);
  for (const fn of set) fn();
}

// ---- Retention: a file not written for RETENTION_DAYS is deleted; an empty, idle channel goes too -----------------
async function sweep() {
  const cutoff = Date.now() - RETENTION_DAYS * 86400e3;
  for (const [cid, ch] of channels) {
    await withLock(cid, async () => {
      let changed = false;
      for (const [fid, f] of Object.entries(ch.files)) {
        if (f.mtime < cutoff) {
          delete ch.files[fid];
          totalBytes -= f.size;
          await fs.rm(path.join(DATA, cid, fid + ".bin"), { force: true });
          changed = true;
        }
      }
      if (!Object.keys(ch.files).length && (ch.touched || 0) < cutoff) {
        channels.delete(cid);
        await fs.rm(path.join(DATA, cid), { recursive: true, force: true });
        return;
      }
      if (changed) { ch.seq++; await saveChannel(cid, ch); notify(cid); }
    });
  }
}

// ---- HTTP --------------------------------------------------------------------------------------------------------
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, If-Match, If-None-Match, X-Meta",
  "Access-Control-Expose-Headers": "ETag, X-Mtime, X-Meta, X-Seq",
  "Access-Control-Max-Age": "86400",
};
function send(res, status, body, headers = {}) {
  const isBuf = Buffer.isBuffer(body);
  const data = body === undefined ? "" : isBuf ? body : JSON.stringify(body);
  res.writeHead(status, {
    ...CORS,
    "Cache-Control": "no-store",
    ...(body === undefined ? {} : { "Content-Type": isBuf ? "application/octet-stream" : "application/json" }),
    ...headers,
  });
  res.end(data);
}
const err = (res, status, msg) => send(res, status, { error: msg });

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let n = 0;
    req.on("data", (c) => {
      n += c.length;
      if (n > limit) { reject(Object.assign(new Error("too large"), { status: 413 })); req.destroy(); return; }
      parts.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(parts)));
    req.on("error", reject);
  });
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
function tokenOf(req) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,200})$/.exec(req.headers.authorization || "");
  return m ? m[1] : null;
}
function authed(req, ch) {
  const t = tokenOf(req);
  if (!t || !ch) return false;
  const a = Buffer.from(sha(t)), b = Buffer.from(ch.tokenHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const listOf = (ch) => Object.entries(ch.files).map(([id, f]) => ({ id, meta: f.meta, ver: f.ver, mtime: f.mtime, size: f.size }));

async function api(req, res, parts, url) {
  const [cid, kind, fid] = parts;
  if (!ID_RE.test(cid || "")) return err(res, 404, "no such channel");
  let ch = channels.get(cid);

  if (!kind) {
    if (req.method !== "PUT") return err(res, 405, "method");
    const t = tokenOf(req);
    if (!t) return err(res, 401, "token");
    return withLock(cid, async () => {
      ch = channels.get(cid);
      if (ch) return authed(req, ch) ? send(res, 200, { ok: true, seq: ch.seq }) : err(res, 403, "channel taken");
      if (channels.size >= MAX_CHANNELS) return err(res, 507, "relay full");
      // The count starts at the time, so a channel that was dropped and made again never repeats a count a client
      // still holds from its earlier life: that client is given the whole list, not "nothing changed".
      ch = { tokenHash: sha(t), seq: Date.now(), files: {}, touched: Date.now() };
      channels.set(cid, ch);
      await saveChannel(cid, ch);
      send(res, 201, { ok: true, seq: ch.seq });
    });
  }

  if (!authed(req, ch)) return err(res, ch ? 403 : 404, ch ? "token" : "no such channel");

  if (kind === "files" && !fid) {
    if (req.method !== "GET") return err(res, 405, "method");
    const since = parseInt(url.searchParams.get("since") || "0", 10);
    const wait = Math.min(MAX_WAIT, Math.max(0, parseInt(url.searchParams.get("wait") || "0", 10)));
    if (wait && since && since === ch.seq) {
      await new Promise((resolve) => {
        const set = waiters.get(cid) || new Set();
        waiters.set(cid, set);
        const done = () => { clearTimeout(timer); set.delete(done); resolve(); };
        const timer = setTimeout(done, wait * 1000);
        set.add(done);
        res.on("close", done);
      });
      ch = channels.get(cid);
      if (!ch) return err(res, 404, "no such channel");
    }
    if (since && since === ch.seq && url.searchParams.get("brief") === "1") return send(res, 200, { seq: ch.seq, same: true }, { "X-Seq": String(ch.seq) });
    return send(res, 200, { seq: ch.seq, files: listOf(ch) }, { "X-Seq": String(ch.seq) });
  }

  if (kind !== "f" || !ID_RE.test(fid || "")) return err(res, 404, "not found");
  const file = path.join(DATA, cid, fid + ".bin");

  if (req.method === "GET") {
    const f = ch.files[fid];
    if (!f) return err(res, 404, "no such file");
    const head = { ETag: `"${f.ver}"`, "X-Mtime": String(f.mtime), "X-Meta": f.meta };
    const inm = (req.headers["if-none-match"] || "").replace(/"/g, "");
    if (inm && inm === f.ver) return send(res, 304, undefined, head);
    let buf;
    try { buf = await fs.readFile(file); } catch { return err(res, 404, "no such file"); }
    return send(res, 200, buf, head);
  }

  if (req.method === "PUT") {
    const meta = req.headers["x-meta"] || "";
    if (!META_RE.test(meta)) return err(res, 400, "X-Meta");
    let body;
    try { body = await readBody(req, MAX_FILE); } catch (e) { return err(res, e.status || 400, e.message); }
    if (body.length < 29) return err(res, 400, "body"); // 12-byte IV + 16-byte tag + at least one byte
    return withLock(cid, async () => {
      ch = channels.get(cid);
      if (!ch) return err(res, 404, "no such channel");
      const cur = ch.files[fid];
      // If-Match: the version the writer read (or * for "must exist"); If-None-Match: * for "must not exist yet".
      const im = (req.headers["if-match"] || "").replace(/"/g, "");
      const inm = (req.headers["if-none-match"] || "").trim();
      if (im && (!cur || (im !== "*" && cur.ver !== im))) return err(res, 412, "changed");
      if (inm === "*" && cur) return err(res, 412, "changed");
      if (!cur && Object.keys(ch.files).length >= MAX_FILES) return err(res, 507, "channel full");
      const grow = body.length - (cur ? cur.size : 0);
      if (grow > 0 && channelBytes(ch) + grow > MAX_CHANNEL_BYTES) return err(res, 507, "channel full");
      if (grow > 0 && totalBytes + grow > MAX_TOTAL) return err(res, 507, "relay full");
      await fs.mkdir(path.join(DATA, cid), { recursive: true });
      await writeAtomic(file, body);
      const now = Date.now();
      const f = { meta, ver: crypto.randomBytes(9).toString("base64url"), mtime: Math.max(now, cur ? cur.mtime + 1 : 0), size: body.length };
      ch.files[fid] = f;
      totalBytes += grow;
      ch.seq++;
      ch.touched = now;
      await saveChannel(cid, ch);
      notify(cid);
      send(res, cur ? 200 : 201, { ver: f.ver, mtime: f.mtime, seq: ch.seq }, { ETag: `"${f.ver}"`, "X-Mtime": String(f.mtime) });
    });
  }

  if (req.method === "DELETE") {
    return withLock(cid, async () => {
      ch = channels.get(cid);
      if (!ch || !ch.files[fid]) return err(res, 404, "no such file");
      totalBytes -= ch.files[fid].size;
      delete ch.files[fid];
      await fs.rm(file, { force: true });
      ch.seq++;
      ch.touched = Date.now();
      await saveChannel(cid, ch);
      notify(cid);
      send(res, 200, { seq: ch.seq });
    });
  }
  return err(res, 405, "method");
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/markdown; charset=utf-8", ".zip": "application/zip" };
// What the relay's own address shows when no wizard is served here. A pairing link made for this address (#pair=...)
// is offered again on the public wizard, so a QR code from an older wizard or script still gets somewhere.
const ABOUT = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Decision Wizard relay</title>
<style>body{margin:0;padding:32px 22px;background:#12160F;color:#EFE9D6;font:16px/1.55 system-ui,sans-serif}main{max-width:460px;margin:0 auto}
h1{font-size:22px;margin:0 0 10px}p{margin:0 0 12px;color:#C9C1AD}a{display:inline-block;margin-top:6px;padding:11px 18px;border-radius:11px;background:#F2C55C;color:#2A2004;font-weight:700;text-decoration:none}</style></head>
<body><main><h1>A Decision Wizard relay</h1><p>It carries rounds between Claude and your devices, locked so that it cannot read them.</p>
<p id="how">To use it, open your wizard, press Connect, choose A relay, and give it this page's address.</p>
<script>if(/[#&]pair=dwz1\./.test(location.hash)){document.getElementById("how").textContent="This relay holds your rounds, and the wizard itself lives elsewhere. Open it to finish pairing:";var a=document.createElement("a");a.href=${JSON.stringify(WIZARD_URL)}+location.hash;a.textContent="Open the wizard";a.rel="noreferrer";document.querySelector("main").appendChild(a);}</script>
</main></body></html>`;
async function serveStatic(req, res, url) {
  if (!PUBLIC && (req.method === "GET" || req.method === "HEAD") && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" });
    return res.end(req.method === "HEAD" ? undefined : ABOUT);
  }
  if (!PUBLIC || (req.method !== "GET" && req.method !== "HEAD")) return err(res, 404, "not found");
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.join(PUBLIC, path.normalize(rel).replace(/^([/\\])+/, ""));
  if (!file.startsWith(PUBLIC + path.sep)) return err(res, 404, "not found");
  let st;
  try { st = await fs.stat(file); } catch { return err(res, 404, "not found"); }
  if (!st.isFile()) return err(res, 404, "not found");
  res.writeHead(200, {
    "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
    "Content-Length": st.size,
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  if (req.method === "HEAD") return res.end();
  fss.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://relay");
    if (req.method === "OPTIONS") {
      return send(res, 204, undefined, req.headers["access-control-request-private-network"] ? { "Access-Control-Allow-Private-Network": "true" } : {});
    }
    if (url.pathname === "/healthz") return send(res, 200, { ok: true, wizard: !!PUBLIC, channels: channels.size, bytes: totalBytes, maxBytes: MAX_TOTAL });
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "v1" && parts[1] === "c") return await api(req, res, parts.slice(2), url);
    if (parts[0] === "v1") return err(res, 404, "not found");
    return await serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) err(res, 500, "internal");
    else res.destroy();
  }
});

await loadAll();
await sweep();
setInterval(() => { sweep().catch((e) => console.error("sweep", e)); }, 3600e3).unref();
server.listen(PORT, () => console.log(`decision-wizard relay on :${PORT}, data ${DATA}, ${channels.size} channels${PUBLIC ? ", serving " + PUBLIC : ""}`));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.close(() => process.exit(0)));
