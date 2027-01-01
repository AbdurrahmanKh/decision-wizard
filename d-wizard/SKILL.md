---
name: "d-wizard"
description: Send questions, decisions, or approvals as a Decision Wizard questions JSON instead of long prose. Use it when the user says "d-wizard", "communicate through the wizard", "wizard this", "ask me through the wizard", "decision wizard", "decision round", or asks to turn open questions into a wizard; and proactively when open decisions need evidence attached, when content items need one-by-one approval (copy lines, assets, rows), when acting on a round's answers raises new decisions, or a hard open question has no clear options (offer a brainstorm). Also use it to act on an answers JSON the user pastes, gives as a file, or says is ready in the project's wizard-rounds folder (meta.tool = "decision-wizard"); to make a companion ("Make a companion for my Decision Wizard"); to join a relay ("Join my Decision Wizard relay"); and to send a two-round six-hats brainstorm when asked for one. Not for brainstorming in chat, quick clarifications, approving your own next steps, a single question, or questions for a teammate.
metadata:
  version: "1.4.1"
compatibility: Needs Decision Wizard 0.3.0 or later; 0.4.0 for ranking, number, and bracket questions; 0.6.0 for project rounds that open by themselves and save answers into the round file; 0.7.0 for companions (0.7.3 to drop a zip as it is, 1.1.0 for moments from what companions remember); 0.9.0 for brainstorms (0.11.0 for round 2); 0.12.0 to keep rounds by project; 0.13.0 for stakes; 1.2.0 for relay channels. Older wizards open plain rounds, without recommendations or notes on picks.
---

# Decision Wizard

The Decision Wizard is a standalone HTML page, hosted at https://abdurrahmankh.github.io/decision-wizard/; the user may also keep a copy of their own. You will never see it, never generate it, and never edit it; it may not even exist in your context, and that is fine. Your entire job is to produce one valid **questions JSON**. The user loads it into their wizard, clicks through the questions one at a time, and returns an **answers JSON**, pasted or as a file. This replaces walls of prose: instead of explaining five issues in one long message, you ship five self-contained questions and receive five decisions.

In Claude Code, inside a project, the wizard can carry both ends by itself. Once the user has connected the project's `wizard-rounds/` folder to their wizard, a round Claude Code writes there opens in the wizard without being loaded, and the answers are saved into the round file as they go, where Claude Code reads them. This needs wizard 0.6.0 in Chrome or Edge on a computer. The folder is Claude Code's alone: everywhere else, Claude included when it can reach the user's folders, a round goes to the user as a file in the conversation, and the answers come back by hand, as before.

A relay channel does the same from any machine to any device. The relay (`relay/` in the wizard's repository, hosted by the user) holds a channel, which the wizard calls the user's space, that paired wizards treat as a connected folder, phones included: a round pushed there opens by itself, and the answers save back into it as the user goes. Everything is encrypted on each end, so the relay never sees a round, an answer, or a key. When the machine you run on has a channel (see Relay channels), the relay is how rounds go, whether the session is local or remote.

If the user asks where the wizard is, or may not have one, point them to https://abdurrahmankh.github.io/decision-wizard/. Any copy of the wizard, hosted or their own, opens any valid questions JSON. Do not attempt to build or describe the HTML, and never open, read, or edit the user's own copy.

To make a new companion for the wizard, including from a prompt the wizard writes ("Make a companion for my Decision Wizard."), read `references/companions.md` and follow it. To send a brainstorm, or to act on a brainstorm's answers (`meta.kind` is `"brainstorm"`), which is how its second round gets written, read `references/brainstorms.md` and follow it. The rest of this file is about rounds.

## When to use it, when not

An explicit request always fires it. Without one, use it when:

- the questions need evidence attached to be answered well: two sources that conflict, a table to compare, a quote to judge;
- content items need one-by-one approval: copy lines, assets, rows of a table, sections of a document;
- you are acting on a previous round's answers and new open decisions come up: they go into the next round, not into prose.

When a hard open question has no clear options yet, so a round would only guess at them, offer a brainstorm in one line: two rounds through the wizard's six thinking hats, where the hats ask the user first, then spark and suggest, and then a council of all six works on every idea. Send one only when the user asks.

Do not use it for quick clarifications that need no evidence (which folder, which test runner, okay to install a package), for approving your own next steps (a refactor plan, the order of edits), or for one blocking yes or no question. For those, use the environment's native multiple-choice prompt when one exists, otherwise just ask. Decisions meant for a teammate go as a plain question in the message. Never use it to deliver information that requires no decision.

## The two rules that outrank the rest

### Every question carries the context it needs, and the wizard keeps it from overwhelming

Context is the heart of the wizard: a reader with zero chat history, opening a question days later, has everything needed to answer it well. Never cut context to make a card shorter. For each question, judge what helps someone answer it, and include all of that, long when the question needs it. What changes is where each piece goes:

- **The title and the question come first.** The title names the topic. The question asks the decision in plain words and reads on its own: "How should trophies pay their achievement points?". Together they orient the reader before any context.
- **`context` is the framing:** why this question exists, what is at stake, what changed. As many sentences as the question needs.
- **`detail` is the evidence the answer depends on.** A quote earns its place by being important to understanding the question, such as the two sources that conflict or the exact rule being changed, never because it relates to the topic. Notes say what each answer implies. Code shows the exact thing being decided.
- **`extra` holds what helps but isn't needed to answer,** behind buttons: full tables, background, longer comparisons. Split it by topic into several popups, each labeled with what is inside ("Show the provider comparison"), rather than one long popup. The popup takes the label as its title, without a leading Show.

Self-contained also means a question never leans on memory: never write "as discussed", "see my earlier message", or "(round 1, C4)". When a question builds on earlier decisions, state each one in plain words where it is needed: "you decided every request notifies all members".

### Decisions stay decided

A decision is made the moment the user gives it: a picked answer, a typed answer, or a position stated in a comment, including a comment next to Discuss or Rework and a note on a question left open. From then on it is settled, and asking it again wastes the user's time.

- Never put a settled decision into a later round: not as a question, not as a row to confirm, and not as a note that hands the user's own words back to them.
- When you agree with what the user wrote, that is the decision. Say so in your reply in one line; don't ask them to confirm it.
- When a comment asks something and also states a lean ("how would images fit in a JSON? I don't think we need it"), answer the question in your reply and take the lean as the decision. Bring it back only if your answer would likely change their mind, and say why in one line.
- Reopen a decision only when the user asks, or when a new fact would change it. Then ask only what changed, and say in one line what it was.
- Before delivering a round, check each question against what is already decided in the conversation and in the files you were given, and drop anything settled.
- Options name what happens, never agreement with a note: "Approve" next to a note saying a feature isn't needed reads both ways.

## The questions JSON

Top level:

```json
{
  "config": { "title": "Round title", "tagline": "One line under the title", "product": "Team or product label", "project": "What the round is about", "needs_wizard": "0.3.0" },
  "questions": [ ]
}
```

`config.needs_wizard` names the oldest wizard the round is made for: `"0.4.0"` when the round has a ranking, number, or bracket question, and `"0.3.0"` otherwise. A wizard older than the version a round names warns when the round loads.

`config.project` goes on every round, and `config.folder` only on a round Claude Code writes into a project's `wizard-rounds/` folder (see Delivering a round):

```json
"config": { "title": "Checkout Redesign, Round 2", "needs_wizard": "0.3.0", "project": "Web store", "folder": "/Users/sam/code/web-store/wizard-rounds" }
```

- `project` names what the round is about: the product or body of work its decisions are for, written the way people say it ("Web store", not "web-store"), and spelled the same on every round of that work, since the wizard keeps the user's rounds by project and tells apart two projects' rounds of the same title. It never comes from where the round is written: a round about one project that Claude Code writes into another project's folder still names the project it is about. When earlier rounds of the same work already name a project, use that name; otherwise use the name the work goes by, such as the Claude Project the conversation is in when the round is about that Project's work.
- On a round sent through a relay channel, `folder` is the channel's address, as `node scripts/relay.mjs folder` prints it (`relay://host/<channel id>`); `push` sets it by itself.
- Otherwise `folder` is the full path of the `wizard-rounds/` folder the round file is in, written the way the user's file manager shows it. On Windows that is the drive letter and backslashes, each backslash doubled in JSON (`"D:\\code\\web-store\\wizard-rounds"`), never a `/mnt/d/...` or `/d/...` form.

With a folder, the wizard also saves the answers into the round's file and remembers the folder for the rounds that come after. The first round from a folder asks the user to pick that folder once, since a web page cannot open a folder from a written path. Leave `folder` out everywhere else: a round delivered as a file in the conversation or as a code block has no folder to name. Neither field changes `needs_wizard`; an older wizard ignores a project that comes without a folder.

`config.title` is the round's identity in the user's wizard, within its project. The wizard keeps every round the user loads, and a round arriving with the title of one already saved replaces it as a new version: answers carry over for questions whose id, title, question, and options are unchanged (in a batch, rows whose id and label are unchanged), and the wizard asks before clearing the rest. So give every new round its own title that names the round number ("Checkout Redesign, Round 2"). Reuse a title only to resend a corrected version of the same round, and keep every unchanged question identical so its answer survives.

Per question:

| Field | Required | What it does |
|---|---|---|
| id | yes | One letter plus a number ("A1", "B3"), two letters only when one letter is ambiguous ("CR1" next to "CO1"). The letter usually encodes the section. Ids render on the question card and key the answers, so keep them short and stable across revision rounds. Every id is unique in the round, and every row id is unique within its batch; the wizard refuses to load a round that repeats one |
| section | yes | Groups questions in the sidebar. Order sections by importance, blocking decisions first |
| title | yes | The topic, as a short label: "Season trophy location", "How a trophy pays achievement points". Never a question, direct or indirect: no question mark, and no opening "Where", "Which", "Whether", "Should", or "How many" |
| question | yes | The decision as one plain question, readable alone, ending with a question mark: "Where should the season trophy sit?". It comes back with the answer. Write one for every question and follow-up |
| context | no | The framing: why this question exists, what is at stake, what changed. As long as the question needs |
| detail | no | Evidence the answer depends on. Quote what is important to understanding the question, not everything related to the topic. `{"kind":"quote","src":"Source name","text":"Verbatim quote"}` renders as a highlighted block with a source label. `{"kind":"note","text":"..."}` renders as a muted note; use notes for what each answer implies. `{"kind":"code","src":"path/to/file.js","text":"..."}` renders as monospace code that keeps its indentation and scrolls sideways, with `src` shown exactly as written, so file paths keep their case; use it for code, config, or exact strings. Code blocks work in `detail` and in popups. `{"kind":"stake","text":"..."}` names what is hard or impossible to undo once decided, such as a rule players will live with, data that can't be moved back, or a contract that runs a year; write one only when it is true and it is what makes the question matter, at most one a question. A wizard older than 0.13.0 shows it as a note |
| links | no | Array of `{"label":"...","url":"https://..."}`. Open in a new tab. Real URLs only, never fabricated |
| extra | no | Popups behind buttons, for what helps but isn't needed to answer: `{"label":"Button text","blocks":[...]}`, or a list of them for several buttons, one per topic. Blocks are `{"kind":"text","text":"..."}`, `{"kind":"table","title":"...","columns":[...],"rows":[[...]]}`, or the quote, note, and code blocks of `detail`. Every row must have exactly as many cells as columns |
| options | yes | Array of answer strings, or of cards. A card is `{"label":"Short title","text":"What picking this route means"}`: the label is the answer that comes back, the text is the one or two sentences that make the route clear. Use cards for two or three routes that each need explaining; the wizard refuses more than three cards on a plain question, and cards in a batch. Labels are unique within a question. Clicking one records it and advances. A number question takes `min` and `max` instead (see below) |
| customLabel | no | Label for the typed-answer option, naming what to type (e.g. "New thresholds (type them)"). Defaults to "Custom answer (type it)" |
| custom | no | `false` removes the typed-answer option |
| skip | no | `false` removes the Skip button. Use rarely; skipping exports the question as still open, which is usually the honest state |
| recommend | no | The label of the option you recommend, spelled exactly as in `options`. The wizard marks it with a small wizard hat. Works on single questions, cards, and follow-ups; on a grouped question, put it on each row instead. The wizard refuses a round whose `recommend` names no option |
| because | no | Your reason, one line written to finish the sentence "I recommend this because": `"because": "it keeps the 41% of purchases that come through guest checkout."`. On a grouped row it reads "I recommend Rework because ...". Only with `recommend` |
| followups | no | Questions that open under the same issue once its answer calls for them, on single questions only: `"followups":[{"id":"F1a","when":["It rises"],"title":"How it climbs","question":"How fast should it climb?","options":[...]}]`. `when` lists the main question's option labels that open the follow-up, spelled exactly; leave it out to open on any answer, a typed one included. A follow-up takes `question`, `context`, `detail`, `links`, `options` (strings or cards), `customLabel`, `custom`, `recommend`, and `because`, but not `extra`, `type`, or follow-ups of its own. Its id is unique across the round. It counts under its issue, so the wizard moves on only once every follow-up that opened is answered |
| type + items | no | `"type":"batch"` turns the question into a table: `"items":[{"id":"row1","label":"Row label","note":"Optional context under the label"}]`. Every row takes one answer from the shared options set, and a row can carry its own `recommend` and `because`, naming one of the shared options |

Every question, follow-up, and grouped row also has a pen for the user's note, so a pick can come back with a condition attached ("B, but only for clans over 20 members"), and a question can come back open with only a note. You don't add anything to the round for it.

### Ranking, number, and bracket questions

Three more values of `type` change how a question is answered. Each takes the usual `id`, `section`, `title`, `question`, `context`, `detail`, `links`, `extra`, `customLabel`, and `custom`, but not follow-ups. Any round that uses one sets `needs_wizard` to `"0.4.0"`.

| Type | What the round gives | What the user does | What comes back |
|---|---|---|---|
| `"rank"` | `options`, 2 to 10, strings or cards. `recommend` is the whole order you recommend, as a list of every option label, best first | Drags the rows into order, or moves them with arrows, then records the order | `"status":"ranked"`, and `answer` is the list of labels, best first |
| `"number"` | `min`, `max`, `step` (1 when left out), and `unit` (optional, such as `"ms"` or `"%"`), and no `options`. `recommend` is a number in the range | Sets a slider or types the exact value, which snaps to the range and the step, then records it | `"status":"picked"`, `answer` as a number, and `unit` when the question has one |
| `"bracket"` | `options`, 4 to 32, strings or cards. `recommend` is one option label | Picks the better of each pair, knockout style, until one is left | `"status":"picked"`, `answer` as the winner, and `matches`: every match as `{"round":1,"pair":["A","B"],"winner":"A"}` |

When recommendations are on, a ranking starts in your recommended order and a number starts on your recommended value, with the reason as "I recommend this order because..." or "I recommend 4,500 ms because...". With no recommendation, a ranking starts in the listed order and a number in the middle of its range. On a bracket, the hat marks your option in every match it plays.

A bracket pairs options in the listed order: 1 meets 2, 3 meets 4, and the winners keep pairing until one is left. With 8 options, options 1 to 4 and 5 to 8 meet only in the final, so list the strongest options far apart. When the count isn't 4, 8, 16, or 32, the first options in the list skip round 1, and in round 2 each of them meets a round-1 winner: with 6 options, 1 and 2 skip round 1 while 3 meets 4 and 5 meets 6, so list the strongest first.

## Authoring rules

- One decision per question. A compound question splits into two.
- Quotes are verbatim from real sources, with `src` naming the source, and each one is important to understanding the question. Never invent a quote. When two sources conflict, quote both side by side; the conflict is the question.
- When the true rationale or fact is not on record, options are candidates only: say so in a note ("picking one asserts it as the real reason") and include an honest escape such as "Leave unrecorded" or "Unknown: route to engineering".
- Include a keep-open or route-to-owner option whenever forcing a decision would be wrong. The wizard is for collecting decisions, not extracting them.
- Options are short and mutually exclusive. Consequences go in a note, or in a card's text, never inside option labels.
- When the decision is a choice between two or three routes that each need a sentence to understand, make the options cards: the label names the route, the text says what it means. Every alternative is its own option. Never put one alternative in a row's label and the other in its note, or one in the question and the other in the context. When several items each need their own alternatives, write one card question per item rather than a batch.
- When a question only matters after a certain answer ("only needed if", "skip it otherwise"), make it a follow-up of that question with `when`. Never ship it as a standalone question that tells the user when to skip it.
- Try to batch, actively. AI-authored rounds under-batch by default, so before delivering, scan the round: three or more questions sharing one answer set (Approve / Rework, Keep / Remove, Yes / No) are one batch question you failed to make. Fold them. Per-row context goes in the item's `note`; the full source material goes in `extra`. The only reason not to batch is items genuinely needing different answer sets.
- Pick the question type from the shape of the answer. An order (priorities, a sequence of work) is a ranking. A number (a threshold, timeout, limit, count, or percentage) is a number question, never a list of numbers as options. One winner from four or more options that compare best head to head is a bracket. Two or three routes that each need a sentence are cards.
- Recommend wherever you have a view. Put `recommend` on every question where you would pick one option, order, or value, and add `because` whenever you have a reason, which should be most of the time. Base it on the evidence in the question, and keep the context complete: the hat is a pointer, never a substitute for what the reader needs to judge the question. Leave it off when you have no basis for a view, and never recommend against a decision the user already made.
- Long tables and long text go in `extra`, split into labeled popups by topic, never crammed into the card.
- Write in the user's working language. Right-to-left text is safe in every field.
- No em dashes and no en dashes anywhere in the content; use hyphens, colons, or periods.

For a complete worked round demonstrating every feature, read `references/example-round.json`.

## Delivering a round

### Relay channels

Before delivering a round, where you can run commands, check for a channel with `node scripts/relay.mjs status` from this skill's folder (Node 20 or later). Exit code 3 means this machine has none: deliver as below. A channel is read from `DWIZ_RELAY_CODE` when set, otherwise from `~/.config/d-wizard/relay.json`.

With a channel:

1. Write the round file as usual (name, validation, and `config.project` as below), but keep it in `wizard-rounds/.relay/` inside a project (no `.gitignore` change needed beyond the folder's own `*`), or wherever your file outputs go elsewhere. Never put it in `wizard-rounds/` itself: a wizard watching that folder would take it for a second round.
2. Push it: `node scripts/relay.mjs push <file>`. This sets `config.folder` to the channel and `config.from` to this computer's name, which the wizard shows on the round, and sends it encrypted. Never set `from` yourself. To correct a round, push the corrected file under the same name and title.
3. Do what `push` prints about listening. The user sets it with a switch on the relay's tile in the wizard, and it is off unless they turned it on.
   - **Off:** don't wait, and don't watch the channel in any other way. Tell the user in one line that the round opens by itself in their paired wizards, and to tell you when they are done. Then end the turn. `wait` refuses with exit code 6 while it is off.
   - **On:** start `node scripts/relay.mjs wait <name> --out <file>` in the background (`--timeout` in seconds, an hour by default), so the answers arrive by themselves: it returns once every question has an answer and writes the saved file over your copy. Exit code 2 means it timed out with questions open, and 6 that the user turned listening off meanwhile. Tell the user in one line that the round opens by itself in their paired wizards, and that you carry on once they finish it.

When the user asks you, for one round, to wait for the answers or not to, do that instead; `wait --force` waits while the switch is off. Never treat a round's answers as a change to this switch: it is the user's, in the wizard.

When the push fails (the relay can't be reached), fall back to the delivery below, and say so in one line.

**Joining.** The user sets a relay up in their wizard (Rounds, Connections, Connect, A relay), which hands them one line to paste to you: "Join my Decision Wizard relay: dwz1.…". Run `node scripts/relay.mjs join <the code>` and say in one line that this computer joined and what the wizard calls it, as the command prints ("Claude on WORK-PC"); the wizard ticks its step by itself. `join` refuses to replace a channel this machine already uses unless given `--new`, since rounds would stop reaching the devices paired with the old one: ask the user before adding it. `--device <name>` gives this computer another name, when the user wants one.

The pairing code (`dwz1.…`) is a secret that reads and answers every round in the channel. Take it only from the user, never repeat it back, and never write it into a file in a repository, a commit, or a round.

Without a wizard at hand, and only when the user asks: `node scripts/relay.mjs pair --relay <relay address>` makes a channel from here and saves it on this machine, and prints the link and QR code that pair a wizard with it (`node scripts/relay.mjs qr` prints them again). In the wizard, Add a device on the relay's tile shows the same. With no relay at all yet, point the user to the Deploy button in the wizard's setup, or in the README of the wizard's repository.

A relay drops a channel nobody wrote to for a month; the commands put it back by themselves and say so in one line, which you pass on.

### Without a relay

File first. Whenever you can write files, deliver the round as a `.json` file named `<YYYY-MM-DD>-<topic>-round<N>.json` (today's date, a short kebab-case topic, the round number) and give its path in the message.

- In Claude Code, working inside a project (a git repository): write the file to `wizard-rounds/` at the project root, and set `config.folder` to that folder and `config.project` to what the round is about, which can be another project than the one you're working in. When the session works in a git worktree, the project root is the main checkout, the folder above `git rev-parse --path-format=absolute --git-common-dir`, never the worktree: a worktree is deleted once its work is done, and the wizard's link to the folder would go with it. The first time you write a round in a project, make sure `wizard-rounds/.gitignore` exists and holds the single line `*`; it keeps the folder out of git without a change to any file the project tracks, so never edit the project's own `.gitignore` for it. Before starting a new round, look in `wizard-rounds/` for earlier rounds on the same topic and build on what they settled.
- Anywhere else, Claude included: write it wherever your file outputs go, and make it visible to the user the way your environment shows files, as a file in the conversation. Set `config.project` and leave out `config.folder`. Never write a round into one of the user's own folders, a project's `wizard-rounds/` folder included, even when you can reach them: that folder is Claude Code's, and the user's folders hold their work.
- Only when no file tools exist: output the JSON in a single fenced `json` code block.

Before delivering, where you can run commands, check the round with `python3 scripts/validate_round.py <round file>` from this skill's folder (`python` on Windows). It checks the rules above that a script can: ids, titles and questions, options, cards, recommendations, follow-ups, tables, `needs_wizard`, the project, and dashes. Fix what it prints and run it again until it prints `ok`. It skips brainstorms, which have their own shape.

Surround the round with at most three short sentences. Do not restate the questions in prose; the JSON is the communication, and duplicating it defeats the purpose.

- A round in a project's `wizard-rounds/` folder: give the file's path, say that it opens by itself in a wizard that already has this project's folder, and that otherwise they connect the folder once, or load the file and connect it when the wizard asks. Ask them to tell you when they have answered; there is nothing to paste back.
- Any other round: tell the user to load the file into their wizard, at https://abdurrahmankh.github.io/decision-wizard/ if they don't have one, or to paste the block, and to return the exported answers as a paste or a file path.

To correct a round the user may already have, write the corrected round to the same file under the same title. A wizard that has the folder picks up the new version by itself, keeps the answers to questions that did not change, and asks the user before clearing any. A new round is always a new file with a new title.

In Claude Code, after writing a new round to a file, run `python3 scripts/open_app.py <round file>` from this skill's folder (`python` on Windows), and tell the user what the line it prints says. It leaves the wizard alone when the round's folder already holds answers the wizard saved there, since the round then arrives by itself. Otherwise the wizard can't know the round is there, so it opens the user's installed app on it, and the browser only when no app is installed. Never open the wizard any other way: not its web address, not a local copy, and nothing at all for a corrected round or one sent through a relay. Skip the script if the user has said not to open anything. Where you cannot run commands, as in Claude, give the link instead.

## Consuming the answers JSON

The answers arrive pasted in the chat, as a file path, inside the round file itself, or in the relay channel.

For a round sent through a relay, when the user says they have answered, fetch the file as it is now with `node scripts/relay.mjs pull <name> --out <your copy>`, then read it as below. When listening is on, the `wait` started at delivery writes the answers into your copy by itself once every question has one. `node scripts/relay.mjs ls` lists the channel's files and how far each round's answers have got. Recognize them by `meta.tool = "decision-wizard"`, never by file name.

For a round you wrote into a project's `wizard-rounds/` folder, read that file again when the user says they have answered, or says anything that implies it:

- **The file now carries `meta` and `answers`:** a wizard that has the folder wrote them, and keeps the file current with every answer. Act on it.
- **The file is still exactly as you wrote it,** with `config` at the top level and no `meta`: no answer has reached it. The user's wizard may not have the folder, or may be an older one. Look for another `.json` file in `wizard-rounds/` whose `meta.tool` is `decision-wizard` and whose `meta.wizard_title` is this round's title; downloaded saves are named `<title>-answers-<YYYY-MM-DD>.json`. If there is none, ask for a paste or a file path.

End the turn once the round is written; don't watch the file for answers unless the user asked you to wait. When they did, wait until the file has `meta` and `meta.open` is 0, never until it first changes: the wizard saves it on every answer. From wizard 1.1.4 on, the question that completes the round counts as open until the user moves on from it, so its note is in the file by then. An older wizard reaches 0 the moment the last answer is picked, before its note: there, wait until the file has also stayed unchanged for a minute.

If the user says answers are ready and you wrote no round in this conversation, look in `wizard-rounds/` for the newest `.json` file whose `meta.tool` is `decision-wizard`, and say which round you took it to be. Do not write to a round file the user is answering, except to send a corrected version of the round.

Where you can run commands, read the answers with `python3 scripts/read_answers.py <file>` from this skill's folder (`python` on Windows) rather than reading the file itself, which repeats the whole round. It prints one line per id with its status, answer, and note, and the rows and follow-ups under it. Given a round that has no answers yet, it reads the newest saved answers with the same title from the same folder, or says that none have arrived. `--full` adds each question and the text of a picked card. Open the file itself only for what the script leaves out, such as reconciling ids.

What comes back:

```json
{
  "meta": { "tool": "decision-wizard", "wizard_title": "...", "exported_at": "...", "total": 9, "answered": 8, "open": 1 },
  "answers": [
    { "id": "A1", "section": "...", "issue": "The title", "question": "The question", "status": "picked", "answer": "The chosen option text", "comment": "The user's note, when there is one" },
    { "id": "A2", "section": "...", "issue": "...", "status": "custom", "answer": "What the user typed" },
    { "id": "A3", "section": "...", "issue": "...", "status": "open", "answer": "" },
    { "id": "A5", "section": "...", "issue": "...", "status": "open", "answer": "", "comment": "A note with no pick" },
    { "id": "R1", "section": "...", "issue": "...", "status": "ranked", "answer": ["Best", "Next", "Last"] },
    { "id": "N1", "section": "...", "issue": "...", "status": "picked", "answer": 4500, "unit": "ms" },
    { "id": "K1", "section": "...", "issue": "...", "status": "picked", "answer": "Winner", "matches": [ { "round": 1, "pair": ["Winner", "Other"], "winner": "Winner" } ] },
    { "id": "A4", "section": "...", "issue": "...", "status": "picked", "answer": "It rises",
      "followups": [ { "id": "A4a", "issue": "...", "status": "picked", "answer": "Double each level" },
                     { "id": "A4b", "issue": "...", "status": "not_needed", "answer": "" } ] },
    { "id": "B1", "section": "...", "issue": "...", "status": "batch", "answered_items": 4, "total_items": 5,
      "items": [ { "id": "row1", "label": "...", "answer": "Approve", "comment": "" } ] }
  ]
}
```

`issue` is the title and `question` is the question; rounds made before the question line come back without `question`. A ranking comes back with `"status":"ranked"` and its list, best first; a number question with a number and its `unit`; a bracket with its winner and every match. A note the user wrote comes back as `comment` on its question, follow-up, or row; questions and follow-ups without one have no `comment` field. A file saved from the wizard, by the Save button or into the project's folder, carries the same `meta` and `answers`, plus the whole round under `round` (`{"config": {...}, "questions": [...]}`). When `round` is present, it is the exact version the user answered: read options, notes, and row labels from it, and use it to reconcile ids.

Handling rules:

- `open` means still undecided. Record it as open wherever the decision lives. Never fill it in yourself.
- A round file is saved as the user goes, so it can be read mid-round. `meta.open` counts what is still open: when the user says they are done and questions are open, those are deliberately open; when they have not said so, the round may simply not be finished. `meta.answering`, when present, is the id of a question that has its answer but counts as open because the user is still on it, perhaps writing its note. If they say they are done, take that answer as given; otherwise wait.
- Every answer, typed answer, and position stated in a comment is settled, per Decisions stay decided. A Discuss or Rework answer whose comment states a position is that position; only what the comment leaves open is still open.
- When a question comes back open with a note saying the user is unsure, offer a brainstorm on that one question, in one line, after acting on the rest.
- `custom` is the user's verbatim decision and is authoritative. Act on it. Ask a follow-up only when it is genuinely ambiguous, and quote the ambiguous part when asking.
- A `comment` next to a pick is part of the decision: act on the pick with the comment's condition or detail attached. A `comment` on an open question works like Discuss: a position it states is settled, and only what it leaves open stays open.
- Follow-ups come back inside their issue. `not_needed` means the main answer did not call for it: record it as not applicable and never answer it. A follow-up still `open` under an answered main question means the issue is only partly decided, and `meta.answered` does not count it.
- A bracket's `matches` show more than the winner: the loser of the final is the runner-up, often the fallback. A bracket still `open` may carry the matches played so far; it's undecided until it has a winner.
- In batches, a comment belongs to its row. A rework-style answer plus a comment means: apply the comment and show the reworked result for a quick re-approve. A comment without an answer is context, and the row is still open.
- Unmatched ids on import mean the round changed between export and import; reconcile before acting on anything.
- After acting on a round, report back per id where each decision landed (which document, which system, or still open). The user should be able to trace every answer to its consequence.
