// Decision Wizard relay, for Cloudflare Workers with a D1 database. The same API as relay/server.mjs, so a wizard and
// relay.mjs talk to either without knowing which one it is.
//
// It is made to fit Cloudflare's free plan:
//   - Nothing is held open. A list that has not changed answers at once, and says how often to ask again ("poll",
//     in seconds), where the Node relay keeps the request waiting. So no time is billed while nothing happens.
//   - A file is one row, and D1 takes rows up to 2 MB: a file can be 1.9 MB here, where the Node relay takes 12 MiB.
//   - The database itself is the cap on everything together (500 MB on the free plan): when it is full, a write
//     answers 507, as the Node relay does.
//
// API (all under /v1/c/:cid, Authorization: Bearer <token>):
//   PUT    /v1/c/:cid               register the channel (first call stores the token hash; later calls must match)
//   GET    /v1/c/:cid/files         list: [{ id, meta, ver, mtime, size }]; with ?since=<seq>&brief=1 a channel that
//                                   has not changed since <seq> answers { seq, same: true }
//   GET    /v1/c/:cid/f/:fid        file body (ETag = ver, X-Mtime, X-Meta); If-None-Match -> 304
//   PUT    /v1/c/:cid/f/:fid        write body (X-Meta = encrypted name; If-Match = ver for a conditional write)
//   DELETE /v1/c/:cid/f/:fid        remove a file
// The relay never sees a key: names and contents arrive encrypted, and it keeps only a hash of the channel's token.

const ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
const META_RE = /^[A-Za-z0-9_-]{1,4096}$/;
const DEFAULTS = { RETENTION_DAYS: 30, MAX_FILE_BYTES: 1900000, MAX_FILES_PER_CHANNEL: 500, MAX_CHANNELS: 1000, MAX_CHANNEL_BYTES: 50 * 1024 * 1024, POLL_SECONDS: 10 };
const WIZARD_URL = "https://abdurrahmankh.github.io/decision-wizard/";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, If-Match, If-None-Match, X-Meta",
  "Access-Control-Expose-Headers": "ETag, X-Mtime, X-Meta, X-Seq",
  "Access-Control-Max-Age": "86400",
};
function send(status, body, headers = {}) {
  const raw = body instanceof Uint8Array || body instanceof ArrayBuffer;
  return new Response(body === undefined ? null : raw ? body : JSON.stringify(body), {
    status,
    headers: { ...CORS, "Cache-Control": "no-store", ...(body === undefined ? {} : { "Content-Type": raw ? "application/octet-stream" : "application/json" }), ...headers },
  });
}
const err = (status, msg) => send(status, { error: msg });
const num = (env, name) => { const v = parseFloat(env[name]); return Number.isFinite(v) && v > 0 ? v : DEFAULTS[name]; };

// ---- The database: made on first use, so deploying needs no extra step ---------------------------------------------
let ready = null;
function schema(db) {
  if (!ready) {
    ready = db.batch([
      db.prepare("CREATE TABLE IF NOT EXISTS channels (cid TEXT PRIMARY KEY, token_hash TEXT NOT NULL, seq INTEGER NOT NULL, touched INTEGER NOT NULL)"),
      db.prepare("CREATE TABLE IF NOT EXISTS files (cid TEXT NOT NULL, fid TEXT NOT NULL, meta TEXT NOT NULL, ver TEXT NOT NULL, mtime INTEGER NOT NULL, size INTEGER NOT NULL, body BLOB NOT NULL, PRIMARY KEY (cid, fid))"),
      db.prepare("CREATE INDEX IF NOT EXISTS files_mtime ON files (mtime)"),
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

async function sha(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function tokenOf(req) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,200})$/.exec(req.headers.get("Authorization") || "");
  return m ? m[1] : null;
}
function same(a, b) { // compared in full, whatever differs
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const newVer = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(9)))).replace(/\+/g, "-").replace(/\//g, "_");
const full = (e) => /SQLITE_FULL|database or disk is full|exceeded maximum DB size|D1_ERROR.*(size|storage|limit)/i.test(String((e && e.message) || e));

async function api(req, env, parts, url) {
  const db = env.DB;
  const [cid, kind, fid] = parts;
  if (!ID_RE.test(cid || "")) return err(404, "no such channel");
  await schema(db);
  const t = tokenOf(req);
  let ch = await db.prepare("SELECT token_hash, seq FROM channels WHERE cid = ?").bind(cid).first();

  if (!kind) {
    if (req.method !== "PUT") return err(405, "method");
    if (!t) return err(401, "token");
    const hash = await sha(t);
    if (!ch) {
      const n = await db.prepare("SELECT COUNT(*) AS n FROM channels").first();
      if (n && n.n >= num(env, "MAX_CHANNELS")) return err(507, "relay full");
      // The count starts at the time, so a channel that was dropped and made again never repeats a count a client
      // still holds from its earlier life: that client is given the whole list, not "nothing changed".
      const born = Date.now();
      const made = await db.prepare("INSERT INTO channels (cid, token_hash, seq, touched) VALUES (?, ?, ?, ?) ON CONFLICT (cid) DO NOTHING").bind(cid, hash, born, born).run();
      if (made.meta.changes) return send(201, { ok: true, seq: born });
      ch = await db.prepare("SELECT token_hash, seq FROM channels WHERE cid = ?").bind(cid).first(); // someone else made it just now
      if (!ch) return err(503, "try again");
    }
    return same(hash, ch.token_hash) ? send(200, { ok: true, seq: ch.seq }) : err(403, "channel taken");
  }

  if (!ch) return err(404, "no such channel");
  if (!t || !same(await sha(t), ch.token_hash)) return err(403, "token");
  const poll = num(env, "POLL_SECONDS");

  if (kind === "files" && !fid) {
    if (req.method !== "GET") return err(405, "method");
    const since = parseInt(url.searchParams.get("since") || "0", 10);
    if (since && since === ch.seq && url.searchParams.get("brief") === "1") return send(200, { seq: ch.seq, same: true, poll }, { "X-Seq": String(ch.seq) });
    const rows = await db.prepare("SELECT fid AS id, meta, ver, mtime, size FROM files WHERE cid = ?").bind(cid).all();
    return send(200, { seq: ch.seq, files: rows.results || [], poll }, { "X-Seq": String(ch.seq) });
  }

  if (kind !== "f" || !ID_RE.test(fid || "")) return err(404, "not found");

  if (req.method === "GET") {
    const inm = (req.headers.get("If-None-Match") || "").replace(/"/g, "");
    if (inm) { // the caller has a copy: say whether it still holds, without reading the file itself
      const h = await db.prepare("SELECT meta, ver, mtime FROM files WHERE cid = ? AND fid = ?").bind(cid, fid).first();
      if (!h) return err(404, "no such file");
      if (h.ver === inm) return send(304, undefined, { ETag: `"${h.ver}"`, "X-Mtime": String(h.mtime), "X-Meta": h.meta });
    }
    const f = await db.prepare("SELECT meta, ver, mtime, body FROM files WHERE cid = ? AND fid = ?").bind(cid, fid).first();
    if (!f) return err(404, "no such file");
    const body = f.body instanceof ArrayBuffer ? new Uint8Array(f.body) : ArrayBuffer.isView(f.body) ? f.body : new Uint8Array(f.body);
    return send(200, body, { ETag: `"${f.ver}"`, "X-Mtime": String(f.mtime), "X-Meta": f.meta });
  }

  if (req.method === "PUT") {
    const meta = req.headers.get("X-Meta") || "";
    if (!META_RE.test(meta)) return err(400, "X-Meta");
    const max = num(env, "MAX_FILE_BYTES");
    if (parseInt(req.headers.get("Content-Length") || "0", 10) > max) return err(413, "too large");
    const body = await req.arrayBuffer();
    if (body.byteLength > max) return err(413, "too large");
    if (body.byteLength < 29) return err(400, "body"); // 12-byte IV + 16-byte tag + at least one byte
    // If-Match: the version the writer read (or * for "must exist"); If-None-Match: * for "must not exist yet".
    const im = (req.headers.get("If-Match") || "").replace(/"/g, "");
    const inm = (req.headers.get("If-None-Match") || "").trim();
    try {
      // The write only lands if the file is still as it was read here, so two writers never both win. A writer that
      // named no version simply looks again.
      for (let turn = 0; turn < 4; turn++) {
        const cur = await db.prepare("SELECT ver, mtime, size FROM files WHERE cid = ? AND fid = ?").bind(cid, fid).first();
        if (im && (!cur || (im !== "*" && cur.ver !== im))) return err(412, "changed");
        if (inm === "*" && cur) return err(412, "changed");
        const tot = await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS bytes FROM files WHERE cid = ?").bind(cid).first();
        if (!cur && tot.n >= num(env, "MAX_FILES_PER_CHANNEL")) return err(507, "channel full");
        const grow = body.byteLength - (cur ? cur.size : 0);
        if (grow > 0 && tot.bytes + grow > num(env, "MAX_CHANNEL_BYTES")) return err(507, "channel full");
        const now = Date.now(), ver = newVer(), mtime = Math.max(now, cur ? cur.mtime + 1 : 0);
        const write = cur
          ? db.prepare("UPDATE files SET meta = ?, ver = ?, mtime = ?, size = ?, body = ? WHERE cid = ? AND fid = ? AND ver = ?").bind(meta, ver, mtime, body.byteLength, body, cid, fid, cur.ver)
          : db.prepare("INSERT INTO files (cid, fid, meta, ver, mtime, size, body) SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM channels WHERE cid = ?) ON CONFLICT (cid, fid) DO NOTHING").bind(cid, fid, meta, ver, mtime, body.byteLength, body, cid);
        const out = await db.batch([
          write,
          db.prepare("UPDATE channels SET seq = seq + 1, touched = ? WHERE cid = ? AND EXISTS (SELECT 1 FROM files WHERE cid = ? AND fid = ? AND ver = ?)").bind(now, cid, cid, fid, ver),
          db.prepare("SELECT seq FROM channels WHERE cid = ?").bind(cid),
        ]);
        if (out[0].meta.changes) {
          const seq = out[2].results && out[2].results[0] ? out[2].results[0].seq : ch.seq + 1;
          return send(cur ? 200 : 201, { ver, mtime, seq }, { ETag: `"${ver}"`, "X-Mtime": String(mtime) });
        }
        if (im || inm === "*") return err(412, "changed");
        if (!(await db.prepare("SELECT 1 AS x FROM channels WHERE cid = ?").bind(cid).first())) return err(404, "no such channel");
      }
      return err(503, "try again");
    } catch (e) {
      if (full(e)) return err(507, "relay full");
      throw e;
    }
  }

  if (req.method === "DELETE") {
    const cur = await db.prepare("SELECT ver FROM files WHERE cid = ? AND fid = ?").bind(cid, fid).first();
    if (!cur) return err(404, "no such file");
    const out = await db.batch([
      db.prepare("DELETE FROM files WHERE cid = ? AND fid = ? AND ver = ?").bind(cid, fid, cur.ver),
      db.prepare("UPDATE channels SET seq = seq + 1, touched = ? WHERE cid = ? AND NOT EXISTS (SELECT 1 FROM files WHERE cid = ? AND fid = ?)").bind(Date.now(), cid, cid, fid),
      db.prepare("SELECT seq FROM channels WHERE cid = ?").bind(cid),
    ]);
    return send(200, { seq: out[2].results && out[2].results[0] ? out[2].results[0].seq : ch.seq + 1 });
  }
  return err(405, "method");
}

// ---- Retention: a file not written for RETENTION_DAYS is deleted; an empty, idle channel goes too -----------------
async function sweep(env) {
  const db = env.DB, cutoff = Date.now() - num(env, "RETENTION_DAYS") * 86400e3;
  await schema(db);
  await db.batch([
    db.prepare("UPDATE channels SET seq = seq + 1 WHERE cid IN (SELECT DISTINCT cid FROM files WHERE mtime < ?)").bind(cutoff),
    db.prepare("DELETE FROM files WHERE mtime < ?").bind(cutoff),
    db.prepare("DELETE FROM channels WHERE touched < ? AND NOT EXISTS (SELECT 1 FROM files WHERE files.cid = channels.cid)").bind(cutoff),
  ]);
}

// What the relay's own address shows. A pairing link made for this address (#pair=...) is offered again on the public
// wizard, so a QR code from an older wizard or script still gets somewhere.
const ABOUT = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Decision Wizard relay</title>
<style>body{margin:0;padding:32px 22px;background:#12160F;color:#EFE9D6;font:16px/1.55 system-ui,sans-serif}main{max-width:460px;margin:0 auto}
h1{font-size:22px;margin:0 0 10px}p{margin:0 0 12px;color:#C9C1AD}a{display:inline-block;margin-top:6px;padding:11px 18px;border-radius:11px;background:#F2C55C;color:#2A2004;font-weight:700;text-decoration:none}</style></head>
<body><main><h1>A Decision Wizard relay</h1><p>It carries rounds between Claude and your devices, locked so that it cannot read them.</p>
<p id="how">To use it, open your wizard, press Connect, choose A relay, and give it this page's address.</p>
<script>if(/[#&]pair=dwz1\\./.test(location.hash)){document.getElementById("how").textContent="This relay holds your rounds, and the wizard itself lives elsewhere. Open it to finish pairing:";var a=document.createElement("a");a.href=${JSON.stringify(WIZARD_URL)}+location.hash;a.textContent="Open the wizard";a.rel="noreferrer";document.querySelector("main").appendChild(a);}</script>
</main></body></html>`;

export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url);
      if (req.method === "OPTIONS") return send(204);
      if (url.pathname === "/healthz") return send(200, { ok: true, wizard: false, poll: num(env, "POLL_SECONDS") });
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "v1" && parts[1] === "c") return await api(req, env, parts.slice(2), url);
      if (url.pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
        return new Response(req.method === "HEAD" ? null : ABOUT, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
      }
      return err(404, "not found");
    } catch (e) {
      console.error(e);
      return err(500, "internal");
    }
  },
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(sweep(env));
  },
};
