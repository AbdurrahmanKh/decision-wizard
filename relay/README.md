# Decision Wizard relay

A relay you host yourself, which lets rounds reach the wizard from any machine, on any device, phones included. It comes in two versions that speak the same API: one for Cloudflare's free plan, deployed with one button, and one for a server of your own.

A project's `wizard-rounds/` folder only works when the agent and the wizard's browser are on the same computer, and phone browsers can't open folders at all. A relay **channel** takes the folder's place: the wizard calls it your space on the relay. Agents push round files to it, and every wizard paired with the channel treats it as a connected folder: new rounds open by themselves, and answers save back into the round's file as you go.

## Privacy

Everything is end-to-end encrypted. A channel is a 32-byte secret, and each end derives its keys from it with HKDF-SHA256:

| Derived | Used for |
|---|---|
| channel id (16 bytes) | the channel's address on the relay |
| token (32 bytes) | bearer token; the relay stores only its SHA-256 |
| encryption key (32 bytes) | AES-256-GCM over file names and contents, bound to the file id |
| name key (32 bytes) | HMAC-SHA256 of a file name gives its id on the relay |

The relay stores ciphertext, sizes and times. It never sees a file name, a round, an answer, or the secret. The pairing code (`dwz1.<relay address>.<secret>`) is the secret, so keep it private: anyone who has it can read and answer the channel's rounds.

## Deploy it to Cloudflare

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/AbdurrahmanKh/Decision-wizard/tree/main/relay/cloudflare)

Sign in to Cloudflare and GitHub and press Deploy. Cloudflare copies `relay/cloudflare/` into a repository of your own, makes the database it names, and gives the relay an https address ending in `workers.dev`. Paste that address into the wizard's setup. It runs on the free plan, with no server to keep up.

This version is a Worker (`relay/cloudflare/worker.mjs`) that keeps the channels in a D1 database, and a daily job that deletes what is too old. It differs from the server version in three ways:

- **It doesn't hold a request open.** A wizard or an agent that waits for a change asks again every few seconds instead. The relay says how often in its answers (`poll`, 10 seconds unless you change it), so a round opens within about 10 seconds of being sent.
- **Its limits are smaller.** A file can be 1.9 MB, encrypted (a D1 row holds 2 MB), a channel 50 MiB, and the free plan gives the database 500 MB in all.
- **It serves no wizard.** Pairing links open the public wizard, or the wizard that made them when that one is on https.

On the free plan Cloudflare answers 100,000 requests a day. A wizard that is open asks about once every 10 seconds for each space, which is some 8,600 requests a day if it stays open around the clock, and a third of that while its window is hidden.

| Variable | Default | |
|---|---|---|
| `RETENTION_DAYS` | 30 | a file not written for this long is deleted |
| `MAX_FILE_BYTES` | 1900000 | per file, encrypted |
| `MAX_FILES_PER_CHANNEL` | 500 | |
| `MAX_CHANNELS` | 1000 | |
| `MAX_CHANNEL_BYTES` | 50 MiB | stored per channel |
| `POLL_SECONDS` | 10 | how often a waiting wizard or agent asks again |

Set them as the Worker's variables in Cloudflare's dashboard. To deploy from a terminal instead of the button: `cd relay/cloudflare`, `npm install`, `npx wrangler deploy`.

## Run it on a server of your own

```sh
docker build -f relay/Dockerfile -t decision-wizard-relay .
docker run -d -p 8080:8080 -v dwiz-relay:/data decision-wizard-relay
```

The image also serves the wizard from the same address, so a paired wizard talks to its own origin, with no CORS and no local network prompts. Put it behind HTTPS: the wizard's encryption needs a secure page. Storage is capped (per channel and in total), so an exposed relay can't be used to fill its disk, but anyone who can reach it can make channels and use that space until the cap. There is no rate limiting or gate on making channels: on the public internet, put it behind your own access control if that matters to you.

| Variable | Default | |
|---|---|---|
| `PORT` | 8080 | |
| `DATA_DIR` | `/data` | channel files |
| `PUBLIC_DIR` | `/app/public` | the wizard; unset to serve only the API |
| `WIZARD_URL` | the public wizard | where the relay's own page sends a pairing link when it serves no wizard |
| `RETENTION_DAYS` | 30 | a file not written for this long is deleted |
| `MAX_FILE_BYTES` | 12 MiB | per file, encrypted |
| `MAX_FILES_PER_CHANNEL` | 500 | |
| `MAX_CHANNELS` | 1000 | |
| `MAX_CHANNEL_BYTES` | 100 MiB | stored per channel |
| `MAX_TOTAL_BYTES` | 1 GiB | stored across every channel; a write past it gets 507 |

Without Docker, run `node relay/server.mjs` (Node 20 or later, no dependencies). Run that way it serves no wizard: its address shows one small page that says what a relay is, and pairing links open the public wizard.

## Pair

In the wizard, open **Rounds**, then **Connections**, press **Connect** and choose **A relay**. Its three steps do the rest:

1. **Your relay.** Type the relay's address. The wizard makes the channel, with a secret nobody else has.
2. **Claude.** The wizard shows one line, `Join my Decision Wizard relay: dwz1...`. Pasted to Claude Code, it has the d-wizard skill run `relay.mjs join <code>` on that machine, which saves the channel in `~/.config/d-wizard/relay.json`. On a machine with no chat, run `node d-wizard/scripts/relay.mjs join <code>` yourself, or set `DWIZ_RELAY_CODE` in the environment.
3. **Your other devices.** Scan the QR code with a phone's camera, or open the link on another computer.

A relay's tile, under Connections, lists what is paired, and its **Add a device** shows the QR code, the link and Claude's line again. Each device keeps a small file about itself in the channel (`wizard-device-...`, locked like every other file), written again once a week: that is where the list comes from, and a device that stops using the channel leaves it after `RETENTION_DAYS`.

The channel can also be made from a terminal: `node d-wizard/scripts/relay.mjs pair --relay https://your-relay` makes it, saves it, and prints the pairing code, the link, and the link as a QR code (`relay.mjs qr` shows it again).

From then on, the d-wizard skill pushes rounds to the channel and reads the answers from it (`relay.mjs push`, `pull`, `ls`). It waits for them by itself (`wait`) only when **Claude listens for my answers** is on, on the relay's tile in the wizard.

A file nobody wrote for `RETENTION_DAYS` is deleted, and then the empty channel. The pairing code still holds: the wizard and `relay.mjs` both make the channel again, empty, the next time they find it gone.

## API

Every call carries `Authorization: Bearer <token>`. All routes are under `/v1/c/<channel id>`.

| Call | |
|---|---|
| `PUT /` | Registers the channel. The first call stores the token's hash, and later calls must match it. |
| `GET /files?since=<seq>&wait=<s>&brief=1` | Lists files as `{ id, meta, ver, mtime, size }`, with the channel's `seq`. With `wait`, the server version holds the request until anything changes. With `brief=1`, a list that hasn't changed since `since` comes back as `{ seq, same: true }`. The Cloudflare version adds `poll`, the seconds to wait before asking again. |
| `GET /f/<id>` | Returns the file. `ETag` is its version, and `If-None-Match` gets a 304. |
| `PUT /f/<id>` | Writes the file. `X-Meta` carries the encrypted name. `If-Match: <ver>` or `If-None-Match: *` make the write conditional, and a mismatch gets a 412. |
| `DELETE /f/<id>` | Removes the file. |

Two calls need no token. `GET /healthz` answers `{ ok: true, wizard }`, where `wizard` says whether this relay also serves the wizard. `GET /` is the wizard, or one small page about the relay when it serves none.

A call to a channel the relay doesn't have gets a 404 with `{ "error": "no such channel" }`, which is how a client tells a dropped channel from a missing file (`no such file`).
