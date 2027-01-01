# Decision Wizard

Answer Claude's decision rounds one question at a time, then hand the answers back.

The Decision Wizard is a single web page that works with Claude's **d-wizard** skill. Claude writes your open decisions into a round file. You load it here and answer it. Claude then acts on each answer and reports where it landed.

**Open the wizard: https://AbdurrahmanKh.github.io/decision-wizard/**

## Install it as an app

The hosted wizard installs as an app, with its own window and icon. It opens offline, and whenever you're online it loads the newest version.

- **On a computer,** in Chrome or Edge: open the wizard's Options and press **Install**, or use **Install app** in the browser's menu.
- **On Android,** in Chrome: open the page, then **Install app** from the menu, or the **Install** button in Options. It replaces a shortcut to the page.
- **On an iPhone or iPad,** in Safari: **Share**, then **Add to Home Screen**.

A local copy of `index.html` keeps working as a plain page; installing is for the hosted wizard.

## Install the skill

- **Claude:** d-wizard comes with the team plugin, so most people have nothing to install. For your own copy, download `d-wizard.skill` from the [latest release](https://github.com/AbdurrahmanKh/decision-wizard/releases/latest) and upload it. In Claude, go to Customize > Skills, click **+**, then **Create skill**, then **Upload a skill**, and choose the file. If an older d-wizard is already in your list, delete it first.
- **Claude Code:** copy the [d-wizard](d-wizard) folder into `~/.claude/skills/` (on Windows, `C:\Users\<you>\.claude\skills\`). If you sign in to Claude Code with your Claude account, a skill installed in Claude shows up there too.

## How it works

1. **Ask for a round.** Say "d-wizard this" and name the topic. Claude may also start one on its own when decisions need weighing.
2. **Get the round file.** In Claude it arrives as a file in the chat, even when Claude can reach your folders. In Claude Code it lands in `wizard-rounds/` in your project.
3. **Load and answer.** Open the wizard and press **Rounds** in the top bar. Its two gold buttons bring a round in: the clipboard loads what you copied, and the page with a plus opens a file. You can also drop the file anywhere on the wizard. Answer each question, or skip it to leave it open. The round **×** beside an answer takes it back, and on a grouped card each answered row has one after its pen. A question's context sits between the question and its answers: **Hide** on the Context panel folds it on that question, and Options can move it under the answers, or beside them on a wide screen. What can't be undone stands out as **At stake**. While the answers are below the window, **Answers below** takes you to them, and Back, Skip, and Finish now stay at the bottom of the window. The bar on top has a flag where each section starts and a wizard hat where you are.
4. **Send the answers back.** Choose **Copy answers JSON** in the companion's menu or on the last screen, and paste it to Claude. Or use **Save round** and give Claude the file. In Chrome or Edge, saving writes the answers into the round file itself, so in Claude Code you just say the answers are ready.

## Brainstorms

When a question is still too open for options, ask Claude for a brainstorm in the wizard. A brainstorm is for finding ideas, not for settling details: those come after, in a round. It looks at one topic through the Six Thinking Hats, each worn by a character: Cap, the capybara (Blue, the point), Tally, the owl (White, realistic), Ruby, the fox (Red, human), Sunny, the bee (Yellow, the dream), Pebble, the tortoise (Black, caution), and Doodle, the chameleon (Green, twists). It always takes two rounds.

**Round 1: the hats ask first.**

- **Questions.** Round 1 opens as a group chat on a phone. Each hat asks you one question, then some bring sparks: a question or two that might set off more ideas. Answer in the box and the next hat starts typing, or skip with **Next question**. Back goes to an earlier question, and the Left and Right arrow keys step through them too.
- **Suggestions.** Then every hat suggests up to four ideas of its own, with what you answered under that hat beside them. Blue's are other paths to the same goal.
- **Kill what misses.** Every card stays unless you kill it, and you can edit or delete your own answers. A killed card crumples into the bin at the top, the only place to bring it back from.
- **Recap.** Cap ends round 1 with every question and what you answered, and the suggestions you kept.

**Round 2: the council.** Send round 1 back, and Claude writes round 2 from it.

- **Your aims** open it: your goals, what you want to avoid, and what else you told the hats. Claude sorts your round 1 answers: only the ones that name something to build or do become ideas.
- **Extras:** a few more ideas from the hats, from what you wrote. Kill any that miss; the rest go to the council.
- **The council:** every idea that survived, one at a time, on a pinboard beside a group chat with the six hats. Claude merges cards that belong together into one idea, and **Show the ideas it came from** lists them. The hats speak in turn, Cap last, with the next one typing while you read; a hat with nothing to say stays quiet, greyed in the chat's header. Each hat hands you something to use, in its own color: Blue a sharper version of the idea, White a known pitfall it looked up, Red a change that makes it feel better to use, Yellow a more useful version, Black a crack, Green a twist or two.
- **Work on the idea:** **Take as a change** sticks a comment onto the board under the idea, like a strip of torn paper. What you write in the chat is your reply to the hat who spoke last: it goes on the board too, and the next hat speaks. Enter with nothing written skips to the next message, and past the last hat, to the next idea. **Add a change** takes one of your own, **Use as the idea's words** takes Blue's version, and **Rewrite** lets you reword the idea yourself, with what you changed marked against the original. The cross takes a change off, or kills the idea. On a phone, the idea is pinned on top of the chat, and a press opens its board.
- **Your order:** what survived, in the order the council suggests. Drag it into your own, or leave it and Claude orders it; **Leave it to Claude** gives it back. The decision round Claude sends next starts from the top.

Send each round back the way you send a round. Brainstorms need wizard 0.9.0 and skill 0.8.0; brainstorms as described here need wizard 1.7.0 and skill 1.4.1. The one-file brainstorms of wizard 0.8.0 no longer open, but the ones already in your list keep their answers.

## Rounds by project

Every round names the project it's about, in Claude and in Claude Code alike, whatever folder it's written into. **Rounds**, in the top bar, opens the list as a panel over the page, under the bar. Press the button again, or anywhere outside the panel, to close it. The number on the button is how many new rounds are waiting.

- **The list** shows the rounds still to answer, newest first. Each row has the title, a circle and a count for how far you got, when it last changed, and its project. The check mark marks a round as answered and the bin deletes it; both show when the mouse rests on the row.
- **Two views.** The buttons beside the search box switch between newest first and grouped by project. The wizard remembers which, and which groups you folded.
- **Find a round.** **Search rounds** looks through titles, taglines, and projects. The project picker under it shows one project's rounds, or all of them.
- **A later round takes the earlier one's place.** When Round 2 of a series comes in, Round 1 moves to Answered by itself, whatever was left open in it. A series is one project's rounds whose titles differ only in the round's number.
- **Older** holds the rounds you haven't touched for a week. **Rounds list**, in Options, makes it 3 days, 2 weeks, or never.
- **Answered** holds the rounds with every question answered, the ones you marked, and the ones a later round replaced, one fold per project. **Back to answer**, on the row of one that still has open questions, brings it back.

None of this is written into a round's file, so Claude still reads its open questions as open. It stays in this browser and its backups. A new version of a round you marked brings it back as New, and the round you have open stays in the list until you open another. **Answers so far**, the last screen, offers **Mark as answered** too while questions are still open.

Project names match loosely, so `decision-wizard` and `Decision Wizard` are one project. A round with no project sorts under its product, then under its folder's name, or under **Other rounds**. A round whose project is only a folder on its own path, while its product names another project, sorts under its product, as Nullovation City's rounds from before its skill 0.1.2 do: they all named the city. Two projects can each have their own "Round 1".

## Project folders, for Claude Code

A round Claude Code writes names the `wizard-rounds/` folder it's in. The first time you load a round from a folder, the wizard says which project's folder it came from, and asks you to connect that folder once, because a web page can't open a folder from a written path. It names the project first and the folder second, since one folder can hold several projects' rounds, and the copy button beside the path puts it on the clipboard for the folder picker's address bar. The wizard checks that the folder holds the round, then remembers it, by the folder's own name. You can also start from the folder: open **Rounds**, then **Connections** at its foot, press **Connect**, and choose **A folder**. The wizard connects it and opens its newest round that has no answers yet. From then on:

- **Your answers save themselves.** Each answer is written into the round's file a moment after you give it. The round counts as finished once you leave the question that completes it, with **Next** for one, so a note on your last answer gets there too. When you're done, tell Claude the answers are ready; there's nothing to copy.
- **New rounds open by themselves.** A round that lands in the folder opens right away. If you're partway through another round, or opened the one on screen less than a minute ago, it waits in the rounds list instead, and the number on the Rounds button goes up. With the list open, its row lights up there; otherwise a notice says it's waiting.
- **Corrected rounds arrive too.** When Claude rewrites a round you've started, the answers to questions that didn't change stay. If an answer would be cleared, the new version waits: **Review** on the round lets you keep yours or replace them.

This works in Chrome and Edge on a computer, while the wizard is open. In a browser tab, the browser asks for your OK again on a later visit: choose **Allow on every visit** there, and it stops asking. The installed app keeps access by itself.

Claude Code leaves the wizard alone when a round lands in a folder you've connected. For a round in a folder the wizard doesn't have yet, or in no folder, it opens the installed app, and opens the browser only when it's sure there's no app, which it can tell on Windows.

**Connections** shows every folder and relay as a tile with its name. Click a tile to open it: give it a name of your own, copy its path, or **Forget** it. **New rounds open by themselves** is a switch for each one; off, its new rounds wait in the list as new and never take the screen. A tile that says **Needs you** waits for your OK, is blocked, or can't be found, and opening it says what to do. A dot on **Connections** means one of them does.

## A relay, from any machine to any device

A project folder only works when Claude Code and the wizard are on the same computer, and phones can't open folders at all. A **relay** takes the folder's place when they aren't: a mailbox between Claude and your devices. Claude drops each round into it from whatever machine it runs on, a dev VM, a server, or a cloud session that can reach it, and every wizard you paired picks it up exactly like a connected folder: new rounds open by themselves, and your answers save back as you go. It works on phones and tablets too.

Everything is encrypted before it leaves your device or Claude's machine. The relay only ever holds locked files: it never sees a round, an answer, a file name, or the key.

**Get a relay.** One button, no server and no commands:

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/AbdurrahmanKh/Decision-wizard/tree/main/relay/cloudflare)

Sign in to Cloudflare and GitHub, press Deploy, and the relay is yours: free, always on, and already on https. To run it on a server of your own instead, [relay/README.md](relay/README.md) shows the Docker way.

**Set it up in the wizard.** Open **Rounds**, then **Connections**, press **Connect** and choose **A relay**. Three steps follow in the same window, and each one explains itself:

1. **Your relay.** Type its address, name it if you like (Home, Work), and the wizard makes your private space on it. With no relay yet, **Deploy one, free** is the same button as above.
2. **Claude.** The wizard shows one line to copy: `Join my Decision Wizard relay: dwz1...`. Paste it to Claude Code on the computer it runs on. The step ticks by itself when Claude joins.
3. **Your other devices.** A QR code for a phone or tablet, and a link for another computer. The step ticks when one joins, and a phone offers to keep the wizard on its Home Screen.

From then on:

- **One relay, a space for each computer.** Run the setup on another computer, with the same relay's address, and it gets a space of its own: one for work and one for home, each with its own Claude. A phone can pair with both.
- **The relay's tile.** In Connections, a relay's tile lists what is paired with it, Claude's computers and your devices, and says when Claude hasn't joined yet. **Add a device** shows the QR code, the link and Claude's line again.
- **Turn it off on one device.** **Use it on this device**, on the tile, turns a relay off without forgetting it. While it's off, this device doesn't see the rounds sent there. The rounds you already have stay, and their answers save once it's on again. Rounds sent meanwhile then arrive in the list as new, without taking the screen one after another.
- **Which computer a round came from.** A round sent through a relay says so, as in "from WORK-PC": on the notice when it arrives, and on the line that says where your answers save.
- **Choose whether Claude listens.** **Claude listens for my answers** is a switch on the relay's tile. Off, as it starts, Claude sends a round and waits until you tell it you're done. On, it carries on by itself as soon as you finish the last question. The switch is kept in the space, encrypted like the rounds, so it's the same on every device you paired, and turning it off also stops a Claude that is already listening.
- **Invite someone.** **Invite someone**, on the tile, gives a link to the wizard that carries your relay's address. Their setup opens with your relay filled in, so they never host one and never type an address. They get a space of their own: they can't see your rounds, and you can't see theirs.
- **Keep the code private.** Claude's line and the pairing link carry your space's code. Anyone who has it can read and answer its rounds.
- **A quiet month undoes nothing.** A relay drops a file nobody wrote for 30 days, and then the empty space. Your pairing holds: the wizard or Claude, whichever notices first, puts the space back.

How the relay works, its limits and its API: [relay/README.md](relay/README.md).

## Opened from another app

A link to the wizard can carry a round: the wizard's address, then `#open=` and the round as base64url JSON, `{ "file": ..., "round": ..., "answers": ... }`, with its file's name and any answers so far. Nullovation City's Wizard it opens rounds this way. The round opens whatever was on screen: one already in your list opens with its answers, a changed version replaces it as loading it would, and a new one comes in with the answers sent along. A round that names no folder saves its answers into a connected folder that holds its file.

In Chrome and Edge on a computer, the installed app takes such a link when it's clicked in the same browser, and opens it in the window it already has. The app's settings in the browser can send its links to a tab instead.

From another browser, or any other app, a `web+dwizard:` link opens the installed app: `web+dwizard:open/` and the round's file name and title as base64url JSON, `{ "file": ..., "title": ... }`. The app registers the link type with the system when it's installed, or on its next update; the first time, the browser and the app may each ask before opening it. The link only names the round, so the round has to be in the wizard already, or in a project folder the wizard has: the wizard opens its file there, or says which folder to open once.

## Companions

A companion stands beside the cards and reacts as you answer. While you type an answer of your own, it writes it in the thought bubble over its head, with a quill: a long answer shows its last words after an ellipsis. Notes stay out of it. On a screen narrower than 1440 px it stands under the question list, or beside the progress bar on a phone, so it never pushes the cards down. Quill, the pocket wizard, and Swoop, the falcon, come with the wizard. Choose one in the Companion card of Options, or None; Quill and Swoop can be hidden there too, from the more button beside the one you chose.

You can add your own, in Chrome and Edge on a computer. Each companion is a folder of pictures, one per pose (`idle.png`, `greet.svg`, and so on; only `idle` is required), with `companion.json` for its name and its lines when it talks. Your companions live in one companions folder on your computer, which you connect once in Options, from **Add a companion**. One more picture is optional: `writing`, the pose it takes while you type. The builder takes it; Create with Claude doesn't ask for it yet.

- **Add one** with **Add a companion**, then **From a folder**, in the Companion card, or by dropping a companion's folder, or its zip, on the wizard. The wizard shows it and asks first, then copies the folder into your companions folder and switches to it. A folder you put in the companions folder yourself joins by itself.
- **Make one with Claude.** **Create with Claude**, in the builder, writes the prompt for you: describe the companion (its name, title, look, art style, sound, mood, and the language of its lines), copy the prompt, and paste it into Claude, with reference pictures if you like. Claude needs the d-wizard skill, version 0.6.2 or later; it draws the poses, writes the lines, and sends the companion back as a zip. Drop the zip on the wizard as it is. In Claude Code, give Claude your companions folder's path and it writes the companion straight in. You can also just ask Claude for a companion in your own words.
- **Make one yourself** with **Add a companion**, then **Make one**. It opens a workshop: a tile for each pose, where you choose or drop a picture; buttons that play the poses the way the wizard will; and a box for each line, moment by moment, with how many lines the moment needs and what it can fill in. **Start from** copies another companion's pictures and lines to begin with. **Save** writes the folder into your companions folder and switches to it.
- **Edit one** with **Edit** beside it in the Companion card, which opens it in the same workshop. Save writes your changes into its folder.
- **Remove one** with **Remove** in the Companion card, which deletes its folder after asking, or delete the folder yourself.
- **Inky, the octopus,** the first companion made this way, is attached to the [wizard 0.7.0 release](https://github.com/AbdurrahmanKh/decision-wizard/releases/tag/wizard-v0.7.0) as `Inky.zip`.

A folder that can't be added, such as one with no idle picture or over 5 MB, gets a red notice saying why. A line never keeps a companion out: one the wizard can't use, such as a line for a moment it doesn't know yet or with a placeholder its moment can't fill, is left out, and the companion comes in with the rest. Edit shows such a line in its box with what to fix, and keeps a newer wizard's moments as they are. Your companions' pictures and lines stay out of the backup, and Clear everything forgets the companions folder without deleting anything in it.

Your companions know you together, as if they share a room: the day of your first round, how many rounds you've finished, the last day you were here, and who was with you then. Each one also counts its own rounds with you, and remembers the last three lines it said for each moment, so a line comes back only after three others, or after all the others when a moment has fewer than four. A companion you remove or hide keeps its count, so it remembers you if it comes back, and the others don't mention it while it's gone. The memory stays in this browser and goes into a backup.

Quill and Swoop speak from it. They welcome you back after 2 days or more away, say something kind about whoever was with you last, notice when it's been 30 of your rounds since they did one with you, and say your first round, your 10th, 50th, and every 100th once, in place of the finish line, and a year since your first round. Once a sitting, they say how many new rounds are waiting, with a button that opens the oldest, and now and then, after a round, how their estimate did. A greeting opens with one opener: the first that fits of these, then late at night, good morning, and back. Stat remarks, in Options, quiets them all. The builder lists these moments under Knowing you, Milestones, and The summary, and Claude writes them for a companion it makes. A companion's lines for them need wizard 1.1.0. A wizard older than that leaves the whole companion out over them, so reload one that's been open since before then.

## Your answers stay with you

Rounds and answers are kept in your own browser, and files go only where you save them. With a project folder connected, your answers are also written into that folder's round files. With a relay connected, they are also sent to your relay, locked on your device first, so the relay holds them without being able to read them. They go nowhere else; the page itself only loads its fonts from Google Fonts.

The wizard keeps them in the browser's large storage, where there is room for years of rounds, and asks the browser not to clear it when the disk runs low. Rounds an older wizard kept in the browser's small storage, which fills at 5 MB, move there by themselves the first time this one opens, in every open window of it. Only the options stay in the small storage.

Each copy of the wizard keeps its own list of rounds, and clearing a browser's site data erases that list. **Back up all rounds**, under **Backup** at the foot of the Rounds panel and next to Clear everything in Options, writes every round and its answers to one file, with what your companions remember about you. **Restore**, beside it, opens that file in any copy of the wizard and brings the rounds back: it adds what's missing, updates what the backup has a newer copy of, and asks before touching a round that changed after the backup was made. What the companions remember is added to what that copy remembers, and nothing is taken away.

## What the files look like

You never need this to use the wizard. It's for anyone writing a round by hand, or reading the files with a script.

### Round

Either a bare array of questions, or an object `{ "config": {...}, "questions": [...] }`.

`config` can hold:

| Field | What it is |
|---|---|
| `title`, `tagline`, `product` | The round's title, the line under it, and the team or product. The title is the round's name in the list. |
| `project` | The project the round is about. A round with none sorts under its product. |
| `folder` | The full path of the `wizard-rounds/` folder the round's file is in, for rounds Claude Code writes. |
| `needs_wizard` | The oldest wizard version the round is made for. |

Each question needs `id`, `section`, `title`, and `options`, a list of answers. Ids are unique in the round, and row ids inside a batch. The rest is optional:

| Field | What it does |
|---|---|
| `question` | The question itself, shown large, with the title as a small topic line above it. |
| `context` | Why the question exists and what's at stake. |
| `detail` | A list of `{ "kind", "src", "text" }`. The kind is `quote`, `note`, `code`, or `stake`; code keeps its indentation and shows `src` as written. |
| `links` | A list of `{ "label", "url" }`. |
| `extra` | A popup behind a button, `{ "label", "blocks" }`, or a list of them. A block is a `text`, a `table` with `title`, `columns`, and `rows`, or a quote, note, or code block. |
| `recommend`, `because` | The label of the recommended option, and the reason, finishing "I recommend this because". |
| `customLabel` | The words on the box for a typed answer. |
| `custom`, `skip` | `false` takes away the typed answer, or Skip. |
| `followups` | Questions that open under this one, each with `when`: the answers that open it. |
| `type` | `batch` shares the options between rows, listed in `items` as `{ "id", "label", "note" }`. `rank` puts 2 to 10 options in order, and `recommend` is the whole order. `number` takes `min`, `max`, `step`, and `unit` in place of options. `bracket` runs 4 to 32 options in knockout pairs, in the listed order. |

### Brainstorm

An object with `config.kind` set to `brainstorm`, a `topic` (a `title` and a `question`, and `context`, `detail`, `links`, and `extra` as a question has them), and the cards of one of its two rounds. Ids use letters, digits, `-`, and `_`, and are unique; ids like `u1` are kept for your own cards.

- **Round 1** has `hold`, the six hats with Blue first, each with a `question` if it asks one; `sparks`, a hat with a `line` and up to three `{ "id", "text" }`; `suggest`, the six hats with Blue last, each with a `line` and up to four `ideas` as `{ "id", "text", "why" }`; and `recap` with its `line`. Sparks and recap are optional.
- **Round 2** has `aims`: Blue's `line`, your `goals`, what to `avoid`, and `said`, the answers from round 1 that weren't ideas. Then `extras`, more ideas from the hats, optional; `ideas` as `{ "id", "text", "by", "hat", "from", "council" }`; and `order` with its `line`, optional. `by` is `you`, the hat that suggested it, or `merged`, and then `merged` lists the cards it came from. `council` holds up to four `{ "hat", "say" }` per hat.

### What the wizard writes

- **Saved file.** The answers with the whole round under `round`, so opening it picks up where you left off. Answers saved into a project folder have the same form.
- **Answers JSON.** `meta` and `answers`, what Copy answers JSON gives. Loaded on their own, answers go into the round with the same title, or into the open one. Matching ids are replaced, and an open entry is ignored unless it carries a note. A note comes back as `comment`.
- **Backup.** Every round with its answers, each in the saved form, under `rounds`.

Complete examples are in [d-wizard/references](d-wizard/references).

## What's in this repository

- `index.html`: the wizard, and this site's homepage.
- `manifest.webmanifest`, `sw.js`, and `icons/`: what makes the hosted wizard installable as an app, with its icons. The service worker keeps a copy for offline use and loads the newest version whenever you're online.
- `d-wizard/`: the skill. This folder is its source; `references/example-round.json` is a complete worked round, `references/brainstorms.md` is how Claude writes a brainstorm's two rounds and reads their answers, with `references/example-brainstorm.json` and `references/example-brainstorm-round2.json` as complete ones, and `references/companions.md` is how Claude makes a companion. `scripts/validate_round.py` checks a round before Claude sends it, `scripts/open_app.py` opens the installed app on a round the wizard can't know about, and `scripts/read_answers.py` prints a round's answers one line per id.
- `.nojekyll`: tells GitHub Pages to serve every file exactly as uploaded.

## Versions

- **Wizard: 1.7.0.** It's shown at the bottom of the wizard's Options panel.
- **Skill: 1.4.1.** It's in the skill's `SKILL.md`. It needs wizard 0.3.0 or later, 0.4.0 for rounds with ranking, number, or bracket questions, 0.6.0 for project folders, 0.7.0 for companions, 0.7.3 to drop a companion's zip on the wizard as it is, 0.9.0 for brainstorms, 0.11.0 for their round 2, 0.12.0 to keep rounds by project, 0.13.0 to set a stake apart from the notes, 1.1.0 for a companion's lines in the moments that come from what the companions remember, 1.2.0 for relay channels, and 1.3.0 for the switch that lets Claude listen for answers.

A minor update bumps the last number (0.2.2). A major update bumps the middle number (0.3.0). What changed in each version is in [CHANGELOG.md](CHANGELOG.md).
