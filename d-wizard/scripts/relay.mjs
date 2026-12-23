#!/usr/bin/env node
// Decision Wizard relay client for agents. Zero dependencies, Node 20 or later.
//
// A relay channel works like a project's wizard-rounds folder that every paired wizard can reach, phones included.
// Rounds pushed here open by themselves in paired wizards, and the answers save back into the same file.
// Everything is encrypted here before it leaves: the relay never sees file names, rounds, answers, or keys.
//
//   node relay.mjs pair --relay https://wizard.example.com   make a new channel; prints the pairing code and link
//   node relay.mjs join <code>                                use an existing channel on this machine
//   node relay.mjs status                                     the channel this machine uses, and whether it answers
//   node relay.mjs push <round.json> [--name <file name>]     send a round (sets config.folder to the channel)
//   node relay.mjs ls                                         files in the channel, newest first
//   node relay.mjs pull <name> [--out <path>]                 a file as it is now (answers once the wizard saved)
//   node relay.mjs wait <name> [--timeout <s>] [--out <path>] until every question has an answer (exit 2 on timeout)
//   node relay.mjs rm <name>                                  remove a file
//
// The channel is read from DWIZ_RELAY_CODE (a pairing code) when set, otherwise from the config file:
// DWIZ_RELAY_CONFIG, or ~/.config/d-wizard/relay.json.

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

// ---- Config ------------------------------------------------------------------------------------------------------
const CONFIG = process.env.DWIZ_RELAY_CONFIG || path.join(os.homedir(), ".config", "d-wizard", "relay.json");
function loadChannel() {
  if (process.env.DWIZ_RELAY_CODE) return decodeCode(process.env.DWIZ_RELAY_CODE);
  let c;
  try { c = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch { c = null; }
  if (!c || !c.relay || !c.secret) die(`No relay channel on this machine. Run: node relay.mjs join <code>  (or set DWIZ_RELAY_CODE)`, 3);
  return c;
}
function saveChannel(c) {
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify({ relay: c.relay, secret: c.secret }, null, 2) + "\n", { mode: 0o600 });
}

// ---- HTTP --------------------------------------------------------------------------------------------------------
async function call(ch, k, method, p, { body, headers = {}, ok = [200, 201] } = {}) {
  const res = await fetch(ch.relay + "/v1/c/" + k.cid + p, { method, body, headers: { Authorization: "Bearer " + k.token, ...headers } });
  if (!ok.includes(res.status)) {
    let msg = res.statusText;
    try { msg = (await res.json()).error || msg; } catch {}
    const e = new Error(`${method} ${p || "/"}: ${res.status} ${msg}`);
    e.status = res.status;
    throw e;
  }
  return res;
}
async function list(ch, k, since, wait) {
  const q = since ? `?since=${since}&wait=${wait || 0}` : "";
  const j = await (await call(ch, k, "GET", "/files" + q)).json();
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
  return { text: open(k.enc, blob, "file:" + id).toString("utf8"), ver: (res.headers.get("etag") || "").replace(/"/g, "") };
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
    const ch = { relay, secret: b64u(crypto.randomBytes(32)) }, k = keys(ch.secret);
    await call(ch, k, "PUT", "");
    if (!a["no-save"]) saveChannel(ch);
    const code = encodeCode(relay, ch.secret);
    console.log("channel  " + folderPath(relay, k.cid));
    console.log("code     " + code);
    console.log("link     " + relay + "/#pair=" + code + "   (pairs a wizard served from this relay)");
    if (!a["no-save"]) console.log("saved    " + CONFIG);
    console.log("\nKeep the code private: anyone with it can read and answer this channel's rounds.");
    return;
  }
  if (cmd === "join") {
    if (!a._[1]) die("Give the pairing code: node relay.mjs join dwz1.…");
    const ch = decodeCode(a._[1]), k = keys(ch.secret);
    await call(ch, k, "PUT", "");
    saveChannel(ch);
    console.log("joined " + folderPath(ch.relay, k.cid) + "\nsaved  " + CONFIG);
    return;
  }

  const ch = loadChannel(), k = keys(ch.secret);
  const folder = folderPath(ch.relay, k.cid);

  if (cmd === "status") {
    const j = await list(ch, k);
    console.log(`relay   ${ch.relay}\nfolder  ${folder}\nfiles   ${j.files.length}\nconfig  ${process.env.DWIZ_RELAY_CODE ? "DWIZ_RELAY_CODE" : CONFIG}`);
    return;
  }
  if (cmd === "folder") { console.log(folder); return; }
  if (cmd === "code") { console.log(encodeCode(ch.relay, ch.secret)); return; }

  if (cmd === "push") {
    const file = a._[1];
    if (!file) die("Give the round file: node relay.mjs push <round.json>");
    let p;
    try { p = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { die("The round file can't be read as JSON: " + e.message); }
    const cfg = p.config || p.round?.config;
    if (!cfg || typeof cfg !== "object") die("The file has no config: is it a round?");
    cfg.folder = folder; // the channel is the round's folder, so paired wizards save its answers here
    const name = a.name || path.basename(file);
    const r = await putText(ch, k, name, JSON.stringify(p, null, 2) + "\n");
    console.log(`pushed ${name} to ${folder} (version ${r.ver})`);
    return;
  }
  if (cmd === "ls") {
    const j = await list(ch, k);
    const rows = await Promise.all(j.files.sort((x, y) => y.mtime - x.mtime).map(async (f) => {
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
      await list(ch, k, seq, Math.min(25, Math.ceil(left / 1000))); // returns as soon as anything in the channel changes
    }
  }
  if (cmd === "rm") {
    const name = a._[1];
    if (!name) die("Give the file name: node relay.mjs rm <name>");
    await call(ch, k, "DELETE", "/f/" + fileId(k, name), { ok: [200, 404] });
    console.log("removed " + name);
    return;
  }
  die("Commands: pair, join, status, push, ls, pull, wait, rm. See the top of this file.");
}

main().catch((e) => die(e.cause ? `${e.message} (${e.cause.code || e.cause.message})` : e.message));
