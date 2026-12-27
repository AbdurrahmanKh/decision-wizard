# Decision Wizard relay

A self-hosted relay that lets rounds reach the wizard from any machine, on any device, phones included.

A project's `wizard-rounds/` folder only works when the agent and the wizard's browser are on the same computer, and phone browsers can't open folders at all. A relay **channel** takes the folder's place. Agents push round files to it, and every wizard paired with the channel treats it as a connected folder: new rounds open by themselves, and answers save back into the round's file as you go.

## Privacy

Everything is end-to-end encrypted. A channel is a 32-byte secret, and each end derives its keys from it with HKDF-SHA256:

| Derived | Used for |
|---|---|
| channel id (16 bytes) | the channel's address on the relay |
| token (32 bytes) | bearer token; the relay stores only its SHA-256 |
| encryption key (32 bytes) | AES-256-GCM over file names and contents, bound to the file id |
| name key (32 bytes) | HMAC-SHA256 of a file name gives its id on the relay |

The relay stores ciphertext, sizes and times. It never sees a file name, a round, an answer, or the secret. The pairing code (`dwz1.<relay address>.<secret>`) is the secret, so keep it private: anyone who has it can read and answer the channel's rounds.

## Run it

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
| `RETENTION_DAYS` | 30 | a file not written for this long is deleted |
| `MAX_FILE_BYTES` | 12 MiB | per file, encrypted |
| `MAX_FILES_PER_CHANNEL` | 500 | |
| `MAX_CHANNELS` | 1000 | |
| `MAX_CHANNEL_BYTES` | 100 MiB | stored per channel |
| `MAX_TOTAL_BYTES` | 1 GiB | stored across every channel; a write past it gets 507 |

Without Docker, run `node relay/server.mjs` (Node 20 or later, no dependencies).

## Pair

1. On the agent's machine, run `node d-wizard/scripts/relay.mjs pair --relay https://your-relay`. This makes the channel, saves it in `~/.config/d-wizard/relay.json`, and prints the pairing code, the link, and the link as a QR code (`relay.mjs qr` shows it again).
2. On every other machine an agent runs on, run `node relay.mjs join <code>`, or set `DWIZ_RELAY_CODE` in the environment.
3. On every device you answer on, open the link `https://your-relay/#pair=<code>`, or open **Rounds**, then **Connections**, press **Connect**, choose **A relay**, and paste the code. To pair a phone, scan the QR code: either the one the terminal prints, or the one from **Show QR** on a paired wizard (Rounds, then Connections, then the relay's tile).

From then on, the d-wizard skill pushes rounds to the channel and reads the answers from it (`relay.mjs push`, `pull`, `ls`). It waits for them by itself (`wait`) only when **Claude listens for my answers** is on in the wizard's Options.

## API

Every call carries `Authorization: Bearer <token>`. All routes are under `/v1/c/<channel id>`.

| Call | |
|---|---|
| `PUT /` | Registers the channel. The first call stores the token's hash, and later calls must match it. |
| `GET /files?since=<seq>&wait=<s>` | Lists files as `{ id, meta, ver, mtime, size }`. A long-poll returns when anything changes. |
| `GET /f/<id>` | Returns the file. `ETag` is its version, and `If-None-Match` gets a 304. |
| `PUT /f/<id>` | Writes the file. `X-Meta` carries the encrypted name. `If-Match: <ver>` or `If-None-Match: *` make the write conditional, and a mismatch gets a 412. |
| `DELETE /f/<id>` | Removes the file. |
