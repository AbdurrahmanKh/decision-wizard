#!/usr/bin/env node
// Decision Wizard relay client for agents. Zero dependencies, Node 20 or later.
//
// A relay channel works like a project's wizard-rounds folder that every paired wizard can reach, phones included.
// Rounds pushed here open by themselves in paired wizards, and the answers save back into the same file.
// Everything is encrypted here before it leaves: the relay never sees file names, rounds, answers, or keys.
//
//   node relay.mjs pair --relay https://wizard.example.com   make a new channel; prints the pairing code, link and QR code
//                                                             (refuses when this machine has a channel: --new replaces it)
//   node relay.mjs join <code>                                use an existing channel on this machine: the code the
//                                                             wizard hands over ("Join my Decision Wizard relay: ...")
//   node relay.mjs qr                                        the pairing link as a QR code, for a phone's camera
//   node relay.mjs status                                     the channel this machine uses, whether it answers, and
//                                                             the devices paired with it
//   node relay.mjs push <round.json> [--name <file name>]     send a round (sets config.folder to the channel, and
//                                                             config.from to this computer's name)
//   node relay.mjs ls                                         files in the channel, newest first
//   node relay.mjs pull <name> [--out <path>]                 a file as it is now (answers once the wizard saved)
//   node relay.mjs wait <name> [--timeout <s>] [--out <path>] until every question has an answer (exit 2 on timeout);
//                                                             exit 6 when listening is off in the wizard, unless --force
//   node relay.mjs rm <name>                                  remove a file
//
// The channel is read from DWIZ_RELAY_CODE (a pairing code) when set, otherwise from the config file:
// DWIZ_RELAY_CONFIG, or ~/.config/d-wizard/relay.json.
//
// This computer goes by its own name in the wizard ("Claude on WORK-PC", and "from WORK-PC" on its rounds):
// DWIZ_DEVICE or --device <name> gives it another. A pairing link opens the wizard the relay serves, or the public
// wizard when the relay serves none: --wizard <address> names another.

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SALT = Buffer.from("decision-wizard relay v1");
const b64u = (b) => Buffer.from(b).toString("base64url");
const unb64u = (s) => Buffer.from(String(s), "base64url");

// ---- Keys: everything comes from the 32-byte channel secret ------------------------------------------------------
function keys(secret) {
  const S = unb64u(secret);
  if (S.length !== 32) throw new Error("The channel secret must be 32 bytes.");
  const d = (info, n) => Buffer.from(crypto.hkdfSync("sha256", S, SALT, Buffer.from(info), n));
  return { cid: b64u(d("channel", 16)), token: b64u(d("token", 32)), enc: d("encrypt", 32), name: d("name", 32) };
}
const fileId = (k, name) => b64u(crypto.createHmac("sha256", k.name).update(name, "utf8").digest()).slice(0, 32);
function seal(key, plain, aad) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([iv, ct, c.getAuthTag()]);
}
function open(key, blob, aad) {
  blob = Buffer.from(blob);
  const iv = blob.subarray(0, 12), tag = blob.subarray(blob.length - 16), ct = blob.subarray(12, blob.length - 16);
  const d = crypto.createDecipheriv("aes-256-gcm", key, iv);
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]);
}

// ---- Pairing codes: dwz1.<relay url, base64url>.<secret> ---------------------------------------------------------
function encodeCode(relay, secret) { return "dwz1." + b64u(relay) + "." + secret; }
function decodeCode(code) {
  const m = /^dwz1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/.exec(String(code).trim().replace(/^.*#pair=/, ""));
  if (!m) throw new Error("That is not a relay pairing code (dwz1.…).");
  return { relay: unb64u(m[1]).toString("utf8").replace(/\/+$/, ""), secret: m[2] };
}
const folderPath = (relay, cid) => "relay://" + new URL(relay).host + "/" + cid;

/* QR code: byte mode, error correction M, versions 1 to 40, after Project Nayuki's QR Code generator (MIT).
   qrMatrix(text) gives the modules as rows of booleans (true = dark), without the quiet zone. */
function qrMatrix(text){
  var ECC = [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  var BLK = [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  var bytes = Array.prototype.slice.call(new TextEncoder().encode(text));
  function rawModules(v){ var r = (16 * v + 128) * v + 64; if(v >= 2){ var na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if(v >= 7) r -= 36; } return r; }
  function dataCodewords(v){ return Math.floor(rawModules(v) / 8) - ECC[v] * BLK[v]; }
  var ver = 1;
  for(;; ver++){
    if(ver > 40) throw new Error("Too long for a QR code.");
    if(4 + (ver <= 9 ? 8 : 16) + bytes.length * 8 <= dataCodewords(ver) * 8) break;
  }
  /* Data bits: mode, count, bytes, terminator, padding. */
  var bits = [];
  function put(val, n){ for(var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
  put(4, 4); put(bytes.length, ver <= 9 ? 8 : 16);
  bytes.forEach(function(b){ put(b, 8); });
  var cap = dataCodewords(ver) * 8;
  put(0, Math.min(4, cap - bits.length));
  put(0, (8 - bits.length % 8) % 8);
  for(var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
  var data = [];
  for(var i = 0; i < bits.length; i += 8){ var b = 0; for(var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
  /* Reed-Solomon over GF(256), then interleaved blocks. */
  function mul(x, y){ var z = 0; for(var i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  var deg = ECC[ver], div = [];
  for(var d = 0; d < deg - 1; d++) div.push(0);
  div.push(1);
  for(var r = 0, root = 1; r < deg; r++){
    for(var k = 0; k < div.length; k++){ div[k] = mul(div[k], root); if(k + 1 < div.length) div[k] ^= div[k + 1]; }
    root = mul(root, 2);
  }
  function rem(dat){
    var out = div.map(function(){ return 0; });
    dat.forEach(function(b){ var f = b ^ out.shift(); out.push(0); for(var i = 0; i < out.length; i++) out[i] ^= mul(div[i], f); });
    return out;
  }
  var nb = BLK[ver], raw = Math.floor(rawModules(ver) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), blocks = [];
  for(var bi = 0, at = 0; bi < nb; bi++){
    var len = shortLen - deg + (bi < nShort ? 0 : 1), dat = data.slice(at, at + len);
    at += len;
    var e = rem(dat);
    if(bi < nShort) dat.push(0);
    blocks.push(dat.concat(e));
  }
  var cw = [];
  for(var c = 0; c < blocks[0].length; c++){
    for(var bj = 0; bj < nb; bj++){ if(c !== shortLen - deg || bj >= nShort) cw.push(blocks[bj][c]); }
  }
  /* The grid: function patterns first, then the codewords in the zigzag. */
  var size = ver * 4 + 17, mod = [], fn = [];
  for(var y = 0; y < size; y++){ mod.push([]); fn.push([]); for(var x = 0; x < size; x++){ mod[y].push(false); fn[y].push(false); } }
  function set(x, y, dark){ mod[y][x] = !!dark; fn[y][x] = true; }
  for(var t = 0; t < size; t++){ set(6, t, t % 2 === 0); set(t, 6, t % 2 === 0); }
  function finder(cx, cy){
    for(var dy = -4; dy <= 4; dy++) for(var dx = -4; dx <= 4; dx++){
      var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
      if(xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, dist !== 2 && dist !== 4);
    }
  }
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  var al = [];
  if(ver > 1){
    var na = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2;
    al = [6];
    for(var pos = size - 7; al.length < na; pos -= step) al.splice(1, 0, pos);
  }
  for(var ai = 0; ai < al.length; ai++) for(var aj = 0; aj < al.length; aj++){
    if((ai === 0 && aj === 0) || (ai === 0 && aj === al.length - 1) || (ai === al.length - 1 && aj === 0)) continue;
    for(var ey = -2; ey <= 2; ey++) for(var ex = -2; ex <= 2; ex++) set(al[ai] + ex, al[aj] + ey, Math.max(Math.abs(ex), Math.abs(ey)) !== 1);
  }
  function format(mask){
    var dt = (0 << 3) | mask, rm = dt;   /* level M is 0 */
    for(var i = 0; i < 10; i++) rm = (rm << 1) ^ ((rm >>> 9) * 0x537);
    var fb = ((dt << 10) | rm) ^ 0x5412, bit = function(i){ return ((fb >>> i) & 1) !== 0; };
    for(i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for(i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for(i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for(i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  }
  format(0);
  if(ver >= 7){
    var vr = ver;
    for(var vi = 0; vi < 12; vi++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
    var vb = (ver << 12) | vr;
    for(vi = 0; vi < 18; vi++){ var on = ((vb >>> vi) & 1) !== 0, a = size - 11 + vi % 3, bb = Math.floor(vi / 3); set(a, bb, on); set(bb, a, on); }
  }
  for(var right = size - 1, n = 0; right >= 1; right -= 2){
    if(right === 6) right = 5;
    for(var vert = 0; vert < size; vert++) for(var jj = 0; jj < 2; jj++){
      var xx2 = right - jj, up = ((right + 1) & 2) === 0, yy2 = up ? size - 1 - vert : vert;
      if(!fn[yy2][xx2] && n < cw.length * 8){ mod[yy2][xx2] = ((cw[n >>> 3] >>> (7 - (n & 7))) & 1) !== 0; n++; }
    }
  }
  /* Masks: the one with the lowest penalty (runs, 2x2 blocks, finder-like runs, balance). */
  var MASKS = [
    function(x, y){ return (x + y) % 2 === 0; }, function(x, y){ return y % 2 === 0; },
    function(x){ return x % 3 === 0; }, function(x, y){ return (x + y) % 3 === 0; },
    function(x, y){ return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function(x, y){ return x * y % 2 + x * y % 3 === 0; },
    function(x, y){ return (x * y % 2 + x * y % 3) % 2 === 0; }, function(x, y){ return ((x + y) % 2 + x * y % 3) % 2 === 0; }
  ];
  function apply(m){ for(var y = 0; y < size; y++) for(var x = 0; x < size; x++) if(!fn[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x]; }
  function penalty(){
    var p = 0, dark = 0, line = function(get){
      var s = 0, run = 1, seq = "";
      for(var i = 0; i < size; i++){
        var v = get(i);
        seq += v ? "1" : "0";
        if(i > 0 && v === get(i - 1)){ run++; if(run === 5) s += 3; else if(run > 5) s++; } else run = 1;
      }
      var pat = /(?=(1011101(0000)|(0000)1011101))/g;
      while(pat.exec(seq)){ s += 40; pat.lastIndex++; }
      return s;
    };
    for(var y = 0; y < size; y++){
      p += line(function(x){ return mod[y][x]; });
      p += line(function(x){ return mod[x][y]; });
      for(var x = 0; x < size; x++){
        if(mod[y][x]) dark++;
        if(x < size - 1 && y < size - 1 && mod[y][x] === mod[y][x + 1] && mod[y][x] === mod[y + 1][x] && mod[y][x] === mod[y + 1][x + 1]) p += 3;
      }
    }
    var total = size * size;
    return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  }
  var best = 0, bestP = Infinity;
  for(var m = 0; m < 8; m++){
    apply(m); format(m);
    var pp = penalty();
    if(pp < bestP){ best = m; bestP = pp; }
    apply(m);
  }
  apply(best); format(best);
  return mod;
}
// Two rows of modules per line with upper half blocks, in explicit black and white, so it scans on light and dark terminals.
function qrTerminal(text) {
  const m = qrMatrix(text), q = 4, n = m.length + q * 2;
  const dark = (x, y) => x >= q && y >= q && x < n - q && y < n - q && m[y - q][x - q];
  let out = "";
  for (let y = 0; y < n; y += 2) {
    let line = "";
    for (let x = 0; x < n; x++) {
      const top = dark(x, y), bottom = y + 1 < n && dark(x, y + 1);
      line += `\x1b[${top ? 30 : 97};${bottom ? 40 : 107}m\u2580`;
    }
    out += line + "\x1b[0m\n";
  }
  return out;
}
// A pairing link is a wizard's address with the code after it. A relay that serves the wizard is that address; one
// that says it serves none (/healthz: wizard false) leaves the public wizard. An older relay says neither: its own
// address is kept, as before.
const PUBLIC_WIZARD = "https://abdurrahmankh.github.io/decision-wizard";
async function wizardBase(relay, given) {
  if (typeof given === "string" && /^https?:\/\//.test(given)) return given.replace(/[#?].*$/, "").replace(/\/+$/, "");
  try {
    const j = await (await fetch(relay + "/healthz", { signal: AbortSignal.timeout(6000) })).json();
    if (j && j.wizard === false) return PUBLIC_WIZARD;
  } catch {}
  return relay;
}
const pairLink = (base, relay, secret) => base + "/#pair=" + encodeCode(relay, secret);

// ---- Config ------------------------------------------------------------------------------------------------------
const CONFIG = process.env.DWIZ_RELAY_CONFIG || path.join(os.homedir(), ".config", "d-wizard", "relay.json");
function loadChannel() {
  if (process.env.DWIZ_RELAY_CODE) return decodeCode(process.env.DWIZ_RELAY_CODE);
  let c;
  try { c = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch { c = null; }
  if (!c || !c.relay || !c.secret) die(`No relay channel on this machine. Run: node relay.mjs join <code>  (or set DWIZ_RELAY_CODE)`, 3);
  return c;
}
// A name given with --device when pairing or joining is kept with the channel, so every later command uses it.
function savedDevice() {
  if (process.env.DWIZ_RELAY_CODE) return "";
  try { const c = JSON.parse(fs.readFileSync(CONFIG, "utf8")); return typeof c.device === "string" ? c.device : ""; } catch { return ""; }
}
function saveChannel(c, device) {
  const keep = { relay: c.relay, secret: c.secret };
  if (device) keep.device = device;
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify(keep, null, 2) + "\n", { mode: 0o600 });
}

// ---- HTTP --------------------------------------------------------------------------------------------------------
async function call(ch, k, method, p, { body, headers = {}, ok = [200, 201] } = {}, again = true) {
  const res = await fetch(ch.relay + "/v1/c/" + k.cid + p, { method, body, headers: { Authorization: "Bearer " + k.token, ...headers } });
  if (res.status === 404 && p && again) {
    // A relay drops a channel nobody wrote to for a month. The code still holds, so the channel is made again, empty,
    // and the call goes on: a quiet month never undoes a pairing.
    let msg = "";
    try { msg = (await res.clone().json()).error || ""; } catch {}
    if (msg === "no such channel") {
      await call(ch, k, "PUT", "", {}, false);
      console.error("The relay had dropped this channel after a long quiet. It is back, empty: paired devices pick it up again by themselves.");
      return call(ch, k, method, p, { body, headers, ok }, false);
    }
  }
  if (!ok.includes(res.status)) {
    let msg = res.statusText;
    try { msg = (await res.json()).error || msg; } catch {}
    const e = new Error(`${method} ${p || "/"}: ${res.status} ${msg}`);
    e.status = res.status;
    throw e;
  }
  return res;
}
async function list(ch, k, since, wait, brief) {
  const q = since ? `?since=${since}&wait=${wait || 0}${brief ? "&brief=1" : ""}` : "";
  const j = await (await call(ch, k, "GET", "/files" + q)).json();
  if (j.same) return j; // nothing changed since: a relay that knows brief sends no list
  j.files = j.files.map((f) => {
    let name = null;
    try { name = open(k.enc, unb64u(f.meta), "name:" + f.id).toString("utf8"); } catch {}
    return { ...f, name };
  }).filter((f) => f.name);
  return j;
}
async function getText(ch, k, name) {
  const id = fileId(k, name);
  const res = await call(ch, k, "GET", "/f/" + id, { ok: [200, 404] });
  if (res.status === 404) return null;
  const blob = Buffer.from(await res.arrayBuffer());
  return { text: open(k.enc, blob, "file:" + id).toString("utf8"), ver: (res.headers.get("etag") || "").replace(/"/g, ""), mtime: parseInt(res.headers.get("x-mtime"), 10) || 0 };
}
async function putText(ch, k, name, text, ifMatch) {
  const id = fileId(k, name);
  const meta = b64u(seal(k.enc, Buffer.from(name, "utf8"), "name:" + id));
  const headers = { "X-Meta": meta, "Content-Type": "application/octet-stream" };
  if (ifMatch) headers["If-Match"] = ifMatch;
  return (await call(ch, k, "PUT", "/f/" + id, { body: seal(k.enc, Buffer.from(text, "utf8"), "file:" + id), headers })).json();
}

// ---- What a file holds -------------------------------------------------------------------------------------------
function describe(text) {
  let p;
  try { p = JSON.parse(text); } catch { return { kind: "unreadable" }; }
  if (p && p.meta && p.meta.tool === "decision-wizard") return { kind: "answers", title: p.meta.wizard_title, total: p.meta.total, answered: p.meta.answered, open: p.meta.open };
  if (p && p.config) return { kind: "round", title: p.config.title };
  return { kind: "other" };
}

// ---- Listening: the user's switch on the relay's tile in the wizard, kept in the channel. Off unless they turned it on ------
const OPTIONS_FILE = "wizard-options";
async function listening(ch, k) {
  const got = await getText(ch, k, OPTIONS_FILE);
  if (!got) return false;
  try { const o = JSON.parse(got.text); return o.tool === "decision-wizard-options" && o.listen === true; } catch { return false; }
}
const LISTEN_OFF = "Listening is off on the relay's tile in the wizard: don't wait for the answers. The user says when they are done; then use pull.";

// ---- Devices: everything paired with a channel leaves a small file there, so the wizard can show what is paired ----
// Named without .json, so no wizard takes one for a round. The relay drops a file nobody wrote for a month, so each
// is written again once a week by the device it is about: a device that stopped using the channel leaves the list.
const DEVICE_PREFIX = "wizard-device-";
const hiddenFile = (name) => name === OPTIONS_FILE || name.startsWith(DEVICE_PREFIX);
function deviceHost(a) {
  const n = String((a && typeof a.device === "string" && a.device) || process.env.DWIZ_DEVICE || savedDevice() || os.hostname() || "this computer");
  return n.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 60) || "this computer";
}
const deviceFile = (k, host) => DEVICE_PREFIX + fileId(k, "device:claude:" + host).slice(0, 16);
async function announceDevice(ch, k, host, always) {
  const name = deviceFile(k, host);
  if (!always) {
    const got = await getText(ch, k, name);
    if (got && Date.now() - got.mtime < 7 * 86400e3) return;
  }
  await putText(ch, k, name, JSON.stringify({ tool: "decision-wizard-device", kind: "claude", name: host, at: Date.now() }) + "\n");
}
async function devices(ch, k, files) {
  const out = [];
  for (const f of files.filter((x) => x.name.startsWith(DEVICE_PREFIX))) {
    const got = await getText(ch, k, f.name).catch(() => null);
    let d = null;
    try { d = got && JSON.parse(got.text); } catch {}
    if (d && d.tool === "decision-wizard-device" && typeof d.name === "string") out.push({ kind: d.kind === "claude" ? "claude" : "wizard", name: d.name.slice(0, 60), seen: f.mtime });
  }
  return out.sort((x, y) => x.name.localeCompare(y.name));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Commands ----------------------------------------------------------------------------------------------------
function die(msg, code = 1) { console.error(msg); process.exit(code); }
function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const n = a.slice(2); out[n] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; }
    else out._.push(a);
  }
  return out;
}
function writeOut(out, text) {
  if (!out) { process.stdout.write(text.endsWith("\n") ? text : text + "\n"); return; }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, text);
  console.log("wrote " + path.resolve(out));
}

async function main() {
  const a = args(process.argv.slice(2));
  const cmd = a._[0];

  if (cmd === "pair") {
    const relay = String(a.relay || "").replace(/\/+$/, "");
    if (!/^https?:\/\//.test(relay)) die("Give the relay's address: node relay.mjs pair --relay https://wizard.example.com");
    // A second pair would quietly replace the channel this machine uses, and every device paired with it would stop
    // getting rounds. Showing the existing channel again is what is almost always wanted.
    if (!a.new && !a["no-save"]) {
      let cur = null;
      try { cur = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch {}
      if (cur && cur.relay && cur.secret) {
        die(`This machine already has a channel: ${folderPath(cur.relay, keys(cur.secret).cid)}\n` +
            `To pair another device with it, run: node relay.mjs qr\n` +
            `To make a new channel instead (devices paired with the old one stop getting rounds), add --new.`, 5);
      }
    }
    const ch = { relay, secret: b64u(crypto.randomBytes(32)) }, k = keys(ch.secret);
    await call(ch, k, "PUT", "");
    if (!a["no-save"]) saveChannel(ch, typeof a.device === "string" ? deviceHost(a) : "");
    await announceDevice(ch, k, deviceHost(a), true).catch(() => {});
    const code = encodeCode(relay, ch.secret), link = pairLink(await wizardBase(relay, a.wizard), relay, ch.secret);
    console.log("channel  " + folderPath(relay, k.cid));
    console.log("code     " + code);
    console.log("link     " + link + "   (open it in the wizard's browser, or scan it below)");
    if (!a["no-save"]) console.log("saved    " + CONFIG);
    if (!a["no-qr"]) console.log("\nScan with your phone's camera to pair it:\n\n" + qrTerminal(link));
    console.log("Keep the code private: anyone with it can read and answer this channel's rounds.");
    return;
  }
  if (cmd === "join") {
    if (!a._[1]) die("Give the pairing code: node relay.mjs join dwz1.…");
    const ch = decodeCode(a._[1]), k = keys(ch.secret);
    let cur = null;
    try { cur = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch {}
    if (!a.new && cur && cur.secret && cur.secret !== ch.secret) {
      die(`This machine already uses another channel: ${folderPath(cur.relay, keys(cur.secret).cid)}\nAdd --new to switch to ${folderPath(ch.relay, k.cid)}.`, 5);
    }
    await call(ch, k, "PUT", "");
    saveChannel(ch, typeof a.device === "string" ? deviceHost(a) : (cur && cur.secret === ch.secret && typeof cur.device === "string" ? cur.device : ""));
    // The wizard that handed the code over is waiting to see this computer join.
    await announceDevice(ch, k, deviceHost(a), true);
    console.log("joined " + folderPath(ch.relay, k.cid) + "\nsaved  " + CONFIG + "\nThe wizard shows this computer as: Claude on " + deviceHost(a));
    return;
  }

  const ch = loadChannel(), k = keys(ch.secret);
  const folder = folderPath(ch.relay, k.cid);

  if (cmd === "status") {
    const j = await list(ch, k);
    const on = await listening(ch, k);
    await announceDevice(ch, k, deviceHost(a)).catch(() => {});
    const ds = await devices(ch, k, (await list(ch, k)).files);
    console.log(`relay   ${ch.relay}\nfolder  ${folder}\nfiles   ${j.files.filter((f) => !hiddenFile(f.name)).length}\nlisten  ${on ? "on" : "off"}\nconfig  ${process.env.DWIZ_RELAY_CODE ? "DWIZ_RELAY_CODE" : CONFIG}`);
    console.log("paired  " + (ds.map((d) => (d.kind === "claude" ? "Claude on " : "") + d.name).join(", ") || "nothing yet"));
    return;
  }
  if (cmd === "folder") { console.log(folder); return; }
  if (cmd === "code") { console.log(encodeCode(ch.relay, ch.secret)); return; }
  if (cmd === "qr") { const link = pairLink(await wizardBase(ch.relay, a.wizard), ch.relay, ch.secret); console.log(link + "\n\n" + qrTerminal(link)); return; }

  if (cmd === "push") {
    const file = a._[1];
    if (!file) die("Give the round file: node relay.mjs push <round.json>");
    let p;
    try { p = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { die("The round file can't be read as JSON: " + e.message); }
    const cfg = p.config || p.round?.config;
    if (!cfg || typeof cfg !== "object") die("The file has no config: is it a round?");
    cfg.folder = folder; // the channel is the round's folder, so paired wizards save its answers here
    cfg.from = deviceHost(a); // the wizard shows it on the round: "from WORK-PC"
    const name = a.name || path.basename(file);
    const r = await putText(ch, k, name, JSON.stringify(p, null, 2) + "\n");
    console.log(`pushed ${name} to ${folder} (version ${r.ver})`);
    // The round is sent either way: a relay that fails here must not look like a failed push.
    await announceDevice(ch, k, deviceHost(a)).catch(() => {});
    const on = await listening(ch, k).catch(() => false);
    console.log(on ? "Listening is on, on the relay's tile in the wizard: wait for the answers." : LISTEN_OFF);
    return;
  }
  if (cmd === "ls") {
    const j = await list(ch, k);
    const rows = await Promise.all(j.files.filter((f) => !hiddenFile(f.name)).sort((x, y) => y.mtime - x.mtime).map(async (f) => {
      const got = await getText(ch, k, f.name).catch(() => null);
      const d = got ? describe(got.text) : { kind: "unreadable" };
      const state = d.kind === "answers" ? `answers ${d.answered}/${d.total}${d.open ? `, ${d.open} open` : ""}` : d.kind;
      return `${new Date(f.mtime).toISOString().slice(0, 16).replace("T", " ")}  ${state.padEnd(22)}  ${f.name}`;
    }));
    console.log(rows.join("\n") || "(empty)");
    return;
  }
  if (cmd === "pull") {
    const name = a._[1];
    if (!name) die("Give the file name: node relay.mjs pull <name>");
    const got = await getText(ch, k, name);
    if (!got) die("No file " + name + " in the channel.", 4);
    writeOut(a.out, got.text);
    return;
  }
  if (cmd === "wait") {
    const name = a._[1];
    if (!name) die("Give the file name: node relay.mjs wait <name>");
    const until = Date.now() + (parseFloat(a.timeout || "3600") * 1000);
    let seq = 0, last = "";
    for (;;) {
      // Looked at again on every change, so turning it off in the wizard stops a wait that is already running.
      if (!a.force && !(await listening(ch, k))) die(LISTEN_OFF, 6);
      const got = await getText(ch, k, name);
      if (!got) die("No file " + name + " in the channel.", 4);
      const d = describe(got.text);
      if (d.kind === "answers") {
        const line = `${d.answered}/${d.total} answered`;
        if (line !== last) { console.error(line); last = line; }
        if (!d.open || a.any) { writeOut(a.out, got.text); return; }
      }
      const left = until - Date.now();
      if (left <= 0) {
        if (d.kind === "answers" && a.out) writeOut(a.out, got.text);
        die(d.kind === "answers" ? `Timed out with ${d.open} question(s) still open.` : "Timed out with no answers yet.", 2);
      }
      const j = await list(ch, k, seq || -1, 0);
      seq = j.seq;
      // Until anything in the channel changes. A relay that holds the request answers the moment it does. One that
      // never holds answers at once and says how long to leave it ("poll"): this waits that long and asks again.
      for (;;) {
        const rest = until - Date.now();
        if (rest <= 0) break;
        const t0 = Date.now();
        const r = await list(ch, k, seq, Math.min(25, Math.ceil(rest / 1000)), true);
        if (r.seq !== seq) break;
        if (Date.now() - t0 < 1500) await sleep(Math.min(rest, Math.max(2, r.poll || 3) * 1000));
      }
    }
  }
  if (cmd === "rm") {
    const name = a._[1];
    if (!name) die("Give the file name: node relay.mjs rm <name>");
    await call(ch, k, "DELETE", "/f/" + fileId(k, name), { ok: [200, 404] });
    console.log("removed " + name);
    return;
  }
  die("Commands: pair, join, qr, status, push, ls, pull, wait, rm. See the top of this file.");
}

main().catch((e) => die(e.cause ? `${e.message} (${e.cause.code || e.cause.message})` : e.message));
