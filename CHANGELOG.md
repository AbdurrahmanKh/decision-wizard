# Changelog

What changed in the Decision Wizard and the d-wizard skill, newest first. The wizard and the skill keep their own version numbers. 

## Wizard 1.7.1, 1 January 2027

A note saves once, when you stop writing it.

### Fixed

- Wizard: a note, or a comment on a grouped card, no longer saves with every letter. It saves once, two seconds after you stop writing or as soon as you leave its box, in the browser and in the round's file.
- Wizard: after saving into a project's folder, the wizard no longer opens every other file in that folder again.

## Wizard 1.7.0 and skill 1.4.1, 1 January 2027

In the council, each idea is on a pinboard beside the chat, and whatever you write is your reply.

### Added

- Wizard: in a brainstorm's second round, the idea hangs on a pinboard to the right of the chat, with your companion standing on top of it. The changes you take are stickers under it, in two columns. The idea stays in view, and many stickers scroll on their own.
- Wizard: pointing at **Take as a change** shows a faint sticker where the change will land. When you press it, the sticker flies there, and the button becomes a check.
- Wizard: **Add a change**, the empty sticker at the end, takes a change in your own words.
- Wizard: pressing Enter with nothing written skips to the next message, in both rounds. On the last message about an idea, it opens the next idea, ready to type.
- Wizard: on a phone or in a narrow window, the idea is pinned on top of the chat, in two lines with the number of its changes. A press opens the whole board.

### Changed

- Wizard: what you write under a hat's message is your reply to it. It goes on the idea by itself, as a sticker with the hat's words above yours, and the next hat speaks. **Answer it** is gone.
- Wizard: a hat's comment is no longer taken as a new idea, only as a change. New ideas you took in earlier brainstorms stay in them.
- Wizard: **Take as a change** and **Use as the idea's words** sit side by side, each with three chevrons pointing at the idea.
- Wizard: the cross on a sticker takes it off the idea, and its button comes back in the chat.
- Skill: Claude reads a reply to any comment, not only to a question, and the changes you wrote yourself. When one of them is really a new idea, Claude picks it up in the decision round.

### Fixed

- Wizard: the page no longer creeps down a little with every message in a brainstorm's chat.
- Wizard: the hats' names in a brainstorm's chat are easier to read in the light theme.

## Wizard 1.6.1, 1 January 2027

A brainstorm shows its chat from the start again.

### Fixed

- Wizard: a folded **Context** no longer covers the window. Since 1.5.1, a brainstorm opened almost blank until its context was shown, and pressing **Hide** on a question's context did the same.
- Wizard: in **Your rounds**, folding a project no longer covers the window.

## Wizard 1.6.0 and skill 1.4.0, 30 December 2026

A relay is set up in the wizard, in three steps.

### Added

- Relay: a second version, for Cloudflare (`relay/cloudflare/`, a Worker with a D1 database). It speaks the same API, runs on the free plan, is always on, and deploys with one button, from the wizard or the README. The Docker relay stays as it is.
- Wizard: **Connect**, then **A relay**, opens three steps in the same window: **Your relay**, **Claude** and **Your other devices**. Each has one picture, two lines and one button. The wizard makes your private space on the relay itself, and no terminal is needed.
- Wizard: step 1 checks the relay's address in place, and a name box names the space here and on the devices that pair with it. A code from another device can be pasted instead. With no relay yet, **Deploy one, free** is the Deploy button.
- Wizard: step 2 gives one line to paste to Claude Code, "Join my Decision Wizard relay: ...", and ticks by itself when Claude joins.
- Wizard: step 3 shows a QR code for a phone or tablet and a link for another computer, and ticks when a device joins. The link opens the public wizard when the relay serves none, so it always opens a wizard that exists.
- Wizard: a device that opens a pairing link is asked first, by the space's name, and the code leaves its address bar.
- Wizard: a relay's tile lists what is paired with it: Claude on its computer, this browser and your other devices. **Add a device** shows the QR code, the link and Claude's line again, and takes the place of **Show QR**.
- Wizard: **Use it on this device**, on the tile, turns a relay off without forgetting it. While it's off, no round arrives from it, and the rounds you already have can still be answered. Turned on again, the rounds sent meanwhile arrive in the list as new, without opening.
- Wizard: **Invite someone**, on the tile, gives a link to the wizard that carries only your relay's address. Their setup opens with it filled in and makes a space of their own.
- Wizard: a round that came through a relay says which computer sent it, as in "from WORK-PC": on the notice when it arrives, on the line that says where your answers save, and in its row's tooltip.
- Wizard: a phone is offered the Home Screen once, after it pairs.
- Skill: Claude joins a relay from the line you paste, and says what the wizard calls its computer. It takes the pairing code only from you, and never writes it into a repository, a commit or a round.
- Skill: `relay.mjs join` keeps a device name given with `--device`, `push` stamps a round with the computer it came from, and `status` lists what is paired.

### Changed

- Wizard: **Claude listens for my answers** moved from Options to each relay's tile, one switch for each relay. A relay connected before takes the old option's setting.
- Wizard: it asks a relay less. A quiet space costs one small request a look, at the pace the relay asks for, and slower while the page is hidden.
- README: the relay section is written around the Deploy button and the three steps, and **Your answers stay with you** says answers also go to your relay, locked on your device first. `relay/README.md` covers the Cloudflare version, its limits and pairing.

### Fixed

- Relay: a space the relay dropped after a quiet month comes back by itself. The wizard and `relay.mjs` register it again, and both relays number a new space so a returning device never takes it for unchanged.
- Wizard: on a phone, the saving line under a round's title keeps the project's name whole on its own row, and the companion's bubble moves up to stay clear of it.

## Wizard 1.5.1, 30 December 2026

Your rounds and answers live in the browser's large storage.

### Changed

- Wizard: rounds, their answers and the list of rounds are kept in the browser's large storage (IndexedDB), where there is room for years of them. The small storage, which filled at 5 MB on 25 December, keeps only the options, the stats and what your companions remember.
- Wizard: what an older wizard kept moves there by itself the first time this one opens, and leaves the small storage only once it's safely written. A window still on the older wizard starts again on this one.
- Wizard: two windows follow each other as before: a round loaded, answered or deleted in one shows in the other, and Clear everything empties both. Two changes made in the same moment end the same in every window and on disk.
- Wizard: a change made just before closing is kept. Its write starts at once, and one still on its way as the page closes waits in the small storage for the next opening.
- README: **Your answers stay with you** says where rounds are kept, and that they move by themselves.

### Added

- Wizard: a change that can't be saved is said, and tried again every 15 seconds.
- Wizard: when the browser can't open the storage your rounds are in, the page says so, with Reload, and never starts an empty wizard over them. A browser without that storage keeps everything where it was.
- Wizard: asks the browser to keep its storage when the disk runs low.

## Skill 1.3.1, 30 December 2026

Claude stops opening the wizard in the browser.

### Changed

- Skill: a round in a folder your wizard already has opens nothing. Claude only says it's ready, and it reaches the app by itself. Before, Claude opened the wizard's web page in your browser after the first round of a session.
- Skill: a round the wizard can't know about, in a folder you never connected or in no folder, opens the installed app. With a folder, the app names the round and offers to connect it.
- Skill: the browser opens only when no app is installed, which Claude can tell on Windows. When it can't tell, nothing opens, and Claude gives the link in the chat.

### Added

- Skill: `open_app.py` makes that choice, so it comes out the same every time.
- README: when Claude Code opens the app, and when the browser.

## Wizard 1.5.0, 28 December 2026

Your rounds open from the top bar, in a panel like Options.

### Added

- Wizard: two views of the rounds list, newest first and grouped by project. Both show the same row, and the wizard remembers which one you use.
- Wizard: a later round takes the earlier one's place. When Round 2 of a series comes in, Round 1 moves to Answered by itself, and **Back to answer** brings it back.
- Wizard: **Older**, near the end of the list, holds the rounds you haven't touched for a week. **Rounds list**, in Options, makes it 3 days, 2 weeks, or never.
- Wizard: **Connections** shows each folder and relay as a tile. Opening one lets you name it, and choose whether its new rounds open by themselves or wait in the list.
- Wizard: **Guide**, at the foot of the panel, shows how a round works in four short pages, with your companion in them.

### Changed

- Wizard: **Rounds**, in the top bar, replaces the sidebar, its rail, and the Load button. The panel slides over the page and never moves it. Pressing the button again, or anywhere outside, closes it. Options works the same way, and both open under the top bar.
- Wizard: pasting a round and opening a file are two icon buttons of the same size, side by side.
- Wizard: a row shows the title, a circle with how many questions you answered, when it last changed, and its project. The tagline shows when the mouse rests on it.
- Wizard: one **Connect** button asks whether to connect a folder or a relay.
- Wizard: the number on Rounds, and the companion's reminder, count only new rounds, not every round still to answer.
- What the files look like moved from the wizard into the README.

## Wizard 1.4.0, 25 December 2026

Your rounds get a sidebar of their own.

### Added

- Wizard: the **rounds sidebar**, at the left of a window 1280 pixels wide or more, beside the round you're answering. It lists the rounds still to answer like an inbox, newest first, each with its project's colour, when it came, its tagline, and a ring for how far you got. Its arrow folds it into a thin rail and back, and the wizard remembers which.
- Wizard: **Search rounds**, at the top of the list, finds rounds by title, tagline, or project.
- Wizard: a searchable project picker in place of the project buttons, with how many rounds each project has to answer, so it works with many projects.

### Changed

- Wizard: **Answered** keeps each project in a fold of its own, closed at first.
- Wizard: connected folders and relays, with the projects still waiting for a folder, are under **Connect** in the sidebar's rail; **Backup** sits at the foot of the rail, beside Install. Each opens as a panel of the sidebar, in place of the rounds list, and **Rounds** brings the list back.
- Wizard: a new round no longer takes the place of one you opened less than a minute ago, even if you haven't answered anything yet. When it waits and the rounds list is in view, its row lights up there in place of the notice. On a wide window the Load button is gone, since the list is always there; on a narrower one, Load opens the same sidebar as a drawer.
- Wizard: the wide layouts, for the context beside the answers and the companion beside the card, go by the room left beside the sidebar, not by the window's width.

## Wizard 1.3.0 and skill 1.3.0, 24 December 2026

You choose whether Claude listens for your answers.

### Added

- Wizard: **Claude listens for my answers**, under Answering in Options, for rounds sent through a relay. It starts off, and it's kept in the relay channel, so every paired device shows the same switch.
- Skill: `relay.mjs push` and `status` say whether listening is on. `wait` stops with exit code 6 when it's off, also when it's turned off during a wait; `--force` waits anyway, for a round where the user asks for it.

### Changed

- Skill: after sending a round, Claude ends its turn and waits until you say you're done, unless listening is on. Before, it always waited in the background and carried on the moment the last question was answered.

### Fixed

- Skill: the `compatibility` line is short enough for claude.ai, which takes 500 characters at most.

## Wizard 1.2.0 and skill 1.2.0, 23 December 2026

Rounds reach the wizard from any machine, on any device.

### Added

- Relay: `relay/`, a small server you run yourself, with no dependencies (Node 20 or later, or the Docker image). It holds channels that work like a project's `wizard-rounds/` folder for every wizard paired with them, phones included. Names, rounds, and answers are encrypted on each end with AES-256-GCM, with keys derived from the channel's secret, so the relay stores only ciphertext and a hash of each channel's token. Files go 30 days after their last write. The image also serves the wizard itself from the same address.
- Wizard: a relay channel works as a connected folder: its new rounds open by themselves, and answers save back into the round's file as you go, in any browser, phones included. Pair once with a `#pair=` link, by scanning its QR code, or with **Connect a relay** beside Projects in Load. **Show QR**, next to a paired channel in the folders list, shows the link as a QR code so a phone can pair from the desktop.
- Skill: `scripts/relay.mjs` (Node 20 or later, no dependencies) makes or joins a channel, prints its QR code, pushes rounds, waits for their answers, and reads them back. `pair` and `join` won't replace a machine's channel without `--new`, since devices paired with the old one would stop getting rounds.
- Skill: with a channel on the machine, Claude sends every round through it and waits for the answers by itself; the project folder stays the fallback when the relay can't be reached.
- Wizard: a round open on several devices keeps their answers together. Answers saved on one device show up on the others within seconds, and a save never drops an answer another device made; a question changed on both keeps the answer saved last.

### Changed

- Wizard: the service worker never keeps the relay's answers, so a round is always read as it is now.

## Wizard 1.1.4 and skill 1.1.2, 23 December 2026

The last answer waits for its note.

### Fixed

- Wizard: in a round that saves into its project's folder, the answer that completes the round no longer marks it finished while you're still on its question. Before, picking the last answer with ✎, or answering the last row of a grouped card, saved the file with nothing open, and Claude, waiting for that, read the answers before you wrote your note. Now the answer is saved right away, but its question counts as open in the file until you press Next, Finish now, or Ctrl+Enter or ⌘+Enter in its note, open another question or round, or press Save. The project's chip says "Saved. Press Next to finish" until then.

### Added

- Wizard: while it waits, the file's `meta.answering` names the question you're still on.
- Skill: how Claude waits for a round's answers: until `meta.open` is 0, not until the file first changes, which is only your first answer.
- Skill: `read_answers.py` says which question you're still on.

## Wizard 1.1.3 and skill 1.1.1, 12 December 2026

A line never keeps a companion out.

### Fixed

- Wizard: a line the wizard can't use no longer keeps its whole companion out. Before, one moment the wizard didn't know, one line that wasn't text, or one placeholder its moment couldn't fill turned the companion away with a red notice, so a wizard left open since before 1.1.0 turned away every companion that had lines for the new moments. Now that line, or that moment, is left out, and the companion comes in and says the rest. What still keeps a companion out is a problem with the companion itself: no idle picture or one that can't be shown, over 5 MB, a companion.json that isn't valid JSON, or a name that's taken.
- Wizard: Edit, in the Companion card, opens a companion with every line as it's written. A line with a placeholder its moment can't fill shows in its box with what to fix, and lines for a moment this wizard doesn't know are kept as they are when you save.

### Changed

- Skill: the companion guide says a wizard from 1.1.3 on leaves out a line it can't use, while an older one still keeps the whole companion out over it.

## Wizard 1.1.2, 12 December 2026

Lines wait their turn.

### Changed

- Wizard: a companion's line isn't said again until three other lines of the same moment have been, for every companion, the ones you made too. Before, a line was picked at random, skipping only the one just said, so 1 time in 4 a line came back after only two others, and the line after the one just said was picked twice as often as the rest. Now the next line is picked evenly from the ones still free. A moment with fewer than four lines waits for all its others, so its lines take turns.
- Wizard: a greeting that never showed, because you moved on before it played, keeps its turn.
- Wizard: each companion remembers the last three lines it said for each moment in this browser, so the wait holds after a reload and across tabs. A backup keeps them too, and restoring one fills in only the moments this browser has none for. A companion you rename in the builder keeps them under its new name.

## Wizard 1.1.1 and skill 1.1.0, 12 December 2026

The companions you make get the new moments too.

### Added

- Wizard: the builder lists the new moments, so you can write and change a companion's lines for them: Back after days, Back after a week, Back after a month, Someone else had you, You and me again, A year, and What's waiting under Knowing you; First round, 10th round, 50th round, and Every 100th under Milestones; and the estimate's three lines under The summary. Each says when it plays and how many lines it needs, and its preview fills in a sample: 3 days, 34 rounds, 2 rounds.
- Wizard: Start from Quill or Swoop, in the builder, copies their lines for the new moments too.
- Skill: the companion guide lists the new moments, with what each fills in and how many lines it needs, and says they're glad, never guilty, kind about the other companions, and read right with 1 round. It also lists hat, estimate_pace, and knockout, which it had left out since wizard 0.11.3.

### Changed

- Skill: a companion with lines for the new moments needs wizard 1.1.0; an older wizard doesn't know the moments and leaves the companion out.

## Wizard 1.1.0, 11 December 2026

Quill and Swoop speak from what they remember about you, in 82 new lines approved in Companion Bond Lines, Round 1.

### Added

- Wizard: back after time away. On your first round after 2 days or more away, your companion welcomes you back, glad and never sulking, with lines for a few days, a week or more, and a month or more, and says how long it's been: 3 days, 1 week, 2 months. It doesn't need your name set.
- Wizard: they talk about each other. On the day's first round, when another companion was with you the last time you were here, the one beside you says something kind about it, by name, so it works for the companions you made too. A companion you removed or hid is never named.
- Wizard: you and me again. When the companion greeting you hasn't finished a round with you in your last 30 finished rounds, it says so, once for that stretch.
- Wizard: firsts and milestones, each said once by whoever is with you, in place of the usual finish line: your first finished round, the 10th, the 50th, and every 100th from then on, with a line picked at random and the number in it. The first greeting a year after your first round says so, once.
- Wizard: what's waiting. Once a sitting, when the wizard opens on a round and other rounds are still to answer, your companion says how many, with Open the oldest under the line, or Open it when one is waiting.
- Wizard: the estimate's word. About one round in three, after the finish and its summary, your companion says how the estimate the round opened with did: close, within a fifth either way, longer, or quicker. When a round runs long, the companion blames itself, never you.

### Changed

- Wizard: a greeting still opens with one opener, now picked in this order: a year since your first round, back after days away, you and me again, someone else had you last, and then late at night, good morning, and back with your name set, as before. What doesn't fit in that greeting stays unsaid.
- Wizard: Stat remarks, in Options, quiets the new moments too, and the greeting then opens as before.
- Wizard: the companions you made don't say the new moments yet; their lines come once the builder and the skill learn them. Until then the next opener that fits is said, and a milestone keeps the usual finish line.
- Wizard: a backup also keeps that the year since your first round was said, so another browser doesn't say it again.

## Wizard 1.0.4, 11 December 2026

Your companions share one memory of you.

### Added

- Wizard: your companions know you together, as if they share a room. They remember the day of your first round, how many rounds you've finished, the last day you were here, and who was with you then. Each one also counts its own finished rounds with you, so it can tell how many rounds it's been since it was last beside you. They don't say any of it yet: their lines for it come in a lines round.
- Wizard: a companion you remove or hide keeps its count quietly, so it remembers you if you add it back, and while it's gone the others never name it. A companion you rename in the builder keeps its count under its new name.
- Wizard: the memory starts from what this browser already holds. Your first round is the day of the oldest round you answered here, and Rounds finished stays as it was counted.

### Changed

- Wizard: Back up all rounds also writes what your companions remember about you, and Rounds finished in Stats comes back with it. Restoring a backup adds to what this browser's companions remember and never takes any away: the earlier first round, the most rounds finished, the later last day with who was with you then, and each companion's highest count. A backup made before 1.0.4 has no memory in it, so its rounds fill it in: the ones it finished count as finished, and its oldest answered round can be your first.
- Wizard: Clear everything says it also clears what your companions remember about you.

### Fixed

- Wizard: with the wizard open in two tabs or windows, a count one of them made, such as a decision or a finished round, is no longer written over by the other.

## Wizard 1.0.3, 4 December 2026

### Changed

- Wizard: the time estimate is a plain average. It looks at your last 10 rounds in this browser and averages the seconds you spent on a question, and on a row of a grouped card. A round is then its questions at your seconds for a question, and its grouped cards at your seconds for a row, times their rows. Every question you answered counts, in a finished round or not, and one question counts at most 20 minutes. Before, it took the middle value of each question's time over a base for its kind, which came out about a third short, since the questions you write on take three to four times as long, and it counted a whole grouped card as one value next to a plain question.
- Wizard: until 3 rounds have taught it, the estimate starts from 77 seconds a question and 29 a row, the wizard maker's own averages, where it used 63 and 17.
- Wizard: Estimate time left counts every question not yet answered, and the rows still open on a grouped card, at the same seconds.
- Wizard: a nap no longer stops the time on a question, since you may be thinking while your companion sleeps. Leaving the page still stops it, and the round's timer still waits through a nap.
- Wizard: in Options, under Time, Seconds for a plain question is now Seconds for a question, and its note gives your two averages. A row of a grouped card keeps its share of your number.

## Wizard 1.0.2, 30 November 2026

### Fixed

- Wizard: in a brainstorm's council, the chat keeps its height while you add to the idea. Before, each change or answer you stuck onto the idea made the chat shorter, down to 240 px, and it stayed short when you came back to that idea. Now its height is set when the idea opens and holds until you leave, and what you stuck onto the idea doesn't count when you come back. The ideas a merged idea came from, and a context left open in round 1, don't make it shorter either.
- Wizard: when what you stick onto the idea pushes the chat down, the page scrolls only as far as it takes to keep the chat's Back and Next above the bar under the card. A new message in the chat brings them above that bar too, not under it.

## Wizard 1.0.1, 30 November 2026

### Added

- Wizard: a round **×** button takes an answer back, and what it answered is open again. On a grouped card it sits after each answered row's pen, so a row can go back to unanswered; the line over the rows says so. On other questions it sits beside the answer you picked, left of its pen, on a follow-up's answer, and on an answer you typed. A ranking or a number has it beside Recorded, and keeps your order or value, ready to record again. A bracket keeps Run it again.
- Wizard: taking an answer back keeps its note, and stays on the question. A napping companion wakes for it, and says nothing about it.

## Wizard 1.0.0 and skill 1.0.0, 29 November 2026

Version 1.0: the fixes chosen in UX Findings, Round 1, from the methodical UX inspection of every journey through the wizard.

### Added

- Wizard: a first visit says what the wizard is for, in three steps on the first card: get a round (Claude writes one when you ask it to send your open decisions through the Decision Wizard), load it, and hand it back.
- Wizard: a copy button beside a folder's path, in the question that asks you to connect it. The path goes to the clipboard, ready for the folder picker's address bar, and the button shows a check once it's copied.
- Wizard: coming back to a round partway, a toast says where you are and how many questions are still open, such as "Back at C2, Error message tone. 5 of 7 questions still open." It shows when you open the round from Load, and when the page opens after you've been away longer than a nap.
- Wizard: a ranking moved away from the recommended order names that order in words, with Use this order to put it back.
- Wizard: the progress bar is a progress bar to a screen reader, named by where you are and how many are answered. Its flags and hat say their names when the mouse rests on them.

### Changed

- Wizard: "No round loaded" is said once, on the card. The header line says what the wizard does, the question list steps aside until a round is loaded, and Load's empty list says what it will hold.
- Wizard: Load shows Projects once a round names a project or a folder is connected.
- Wizard: in a grouped table, a row's picked answer is filled green with a check, and Continue is a plain button until a row is answered. Once a row is answered, the bar under the card says Next instead of Skip: stays open.
- Wizard: a popup is titled by what it holds: Show the provider comparison opens The provider comparison.
- Wizard: the summary's bar fills by the share answered, and its line says that questions you leave open go back marked open. Reset all is now Clear answers, a plain red word set apart from Save round, the same name its question uses. A brainstorm's is Clear brainstorm.
- Wizard: a round's project is named first and its folder second, by the folder's own name, in the chip above the question, the summary, the question that asks you to connect the folder, and the Loaded toast. A folder that holds other projects' rounds says so where you connect it.
- Wizard: in a brainstorm, the bar's buttons say where they go, such as "On to White's question" or "Back to Blue's question", apart from the chat's own Back and Next question. The topic's context starts folded, and on a computer the chat fits the window below where it starts, down to 240 px, so its answer box is in view. The list beside the cards fades where it's cut while more of it is below.
- Wizard: in Options, one Add a companion button offers From a folder, Make one, and the companions folder, in place of Add, Create, and Pick a folder. Hiding Quill or Swoop sits behind the more button beside the companion you chose, as "Hide Quill from this list".
- Wizard: in the companion builder, the ring on each moment says it's a pose ("greet pose"), with a tip on what it shows.
- Wizard: the companion's opening lines end when you move to another question. An opener, such as the late-night one, is said once in three hours instead of on every round, and the line just said for a moment isn't picked again next time, even after the page reloads. A round you come back to partway is greeted with how many questions are left and the time they may take.
- Wizard: one name for each action: Load a round, Save round, Clear answers, Connect folder (Connect a folder in Load, before a project is named), Mark as answered, and Question in place of Issue on the bar, in the summary, and in the hints.
- Skill: tells the user to connect the folder rather than pick it, and says that a popup's title drops a leading Show.

### Fixed

- Wizard: on a phone, after you answer, the next question opens at its top instead of scrolled past its question and context. Back does the same, and so does each step of a brainstorm.
- Wizard: the Loaded toast, and every other toast, sits above Back, Skip, and Finish now instead of over them.

## Wizard 0.15.2, 27 November 2026

### Fixed

- Wizard: a brainstorm's chat, for round 1's questions and for each idea's council, is its full height from the first message. Before, the device started short and grew with each message until it was full size, and grew again when you answered a hat; on the council it went short again for every new idea. The messages now scroll inside it, and the quote over the box takes its room from the messages.

## Wizard 0.15.1 and skill 0.13.2, 27 November 2026

Your companion offers another one a turn more often, in new lines.

### Changed

- Wizard: your companion offers to call another one in on the day's second new round, as before, and now again on its ninth, then on every ninth after that. An offer that didn't get to play, because its line was cut short or you opened another round first, comes on the next new round instead.
- Wizard: new offer lines for Quill and Swoop, three each, in their own character: Quill is old and sleepy, and Swoop hands over the controls. None of them says which round it is.
- Wizard: the companion builder recommends three offer lines instead of five, and says the offer comes on the day's second round and every ninth.
- Skill: a companion's offer lines are three, and never say which round it is, since the offer now comes on the day's second round and every ninth.

## Wizard 0.15.0, 27 November 2026

Load shows what's left to answer.

### Added

- Wizard: **Answered**, one closed fold at the end of Load's list, with how many it holds. It holds the answered rounds of what the project buttons show: one project's, or every project's under their names in All rounds. It is closed each time Load opens.
- Wizard: **Mark answered** on a round's row in Load, beside Delete when the mouse rests on the row, and always on a touch screen. The round moves to Answered and loses its New. A marked round says Marked after how far you got, and **Back to answer** in the same place brings it back.
- Wizard: **Mark as answered** on Answers so far while questions are still open, under the counts. Once pressed, the line says where the round goes, with Back to answer.

### Changed

- Wizard: Load's list shows only the rounds still to answer. A round with every question answered, or one you marked, moves to Answered. The round you have open stays in the list until you open another. Finish now doesn't mark a round.
- Wizard: a project's heading counts its rounds to answer (3 to answer), All rounds says how many are left to answer in how many projects, and a project with nothing left shows only Answered. On the project buttons, a project with nothing left follows the ones that have rounds to answer, and Other rounds stays last. The buttons still count all rounds.
- Wizard: a new version of a round you marked, with changed questions, takes the mark off and comes back to the list as New.
- Wizard: the mark stays in this browser, follows into other open wizard pages, and goes into backups. The round's file and its answers JSON don't carry it, so its open questions stay open.
- Wizard: Delete on a round's row is a bin icon.

## Wizard 0.14.5, 25 November 2026

### Changed

- Wizard: a napping companion wakes when you write in one of the round's boxes: your own answer, a follow-up's, a note, a grouped card's row note, a number, or a brainstorm card. It wakes when you click Next too, or Continue on a grouped card. Opening a box, sliding a number, Back, moving the mouse, scrolling, and clicks elsewhere still leave it asleep, and so does typing in Options.

## Wizard 0.14.4, 25 November 2026

### Added

- Wizard: while you type an answer of your own, to a question or a follow-up, your companion writes it in the thought bubble over its head, with a quill, word by word as you type. A long answer shows its end: the last words, after an ellipsis, so "talk talk talk" at the end of a long answer reads "...talk talk talk". The thought fades a few seconds after you stop typing, and goes when you leave the box or record the answer. A note, a grouped card's row note, and brainstorms leave it out. On a phone it never covers one of your companion's lines.

## Wizard 0.14.3, 21 November 2026

### Fixed

- Wizard: Load no longer puts every round from Nullovation City's folder under Nullovation City. Before its skill 0.1.2, the city named every round it was sent "Nullovation City", whatever project its task was in. A round whose project is only a folder on its own path, while its product names another project, now sorts under its product: a Mammoth Expedition task's round under Mammoth Expedition, a Decision Wizard task's under Decision Wizard. The round's header names it the same way. A product that starts with the project's name, such as Nullovation City Hall, stays under the project. Your answers and the rounds' files don't change.

## Wizard 0.14.2, 20 November 2026

### Changed

- Wizard: your companion says your name in its color, bold, like the counts and times it fills in: in good morning, late night, and welcome back, and in "Nice to meet you" when you type it in Options. The companion builder's samples show it the same way.

## Wizard 0.14.1, 17 November 2026

### Added

- Wizard: **Estimate time left** in the companion's menu, right under Sleep, with a clock. Your companion says how long what's still open may take, with its estimate lines and the same pace as the estimate when a round opens. It counts only what's left: questions still open, the rows of a grouped card not yet answered, follow-ups still open, and matches still to play. With speech bubbles off, or a companion with no estimate lines, a notice says it instead. It shows while the round has a question open, and not in brainstorms.

### Changed

- Wizard: in the companion builder, the Estimate moment says its lines are also said when you ask from the menu.

## Wizard 0.14.0, 17 November 2026

Load, reworked: what you open it for comes first, and folders stay quiet until they need you.

### Added

- Wizard: **Paste JSON** in Load, beside Choose file. One click loads what you copied. When the browser won't let the wizard read it, or nothing is copied, a paste box opens under the button and says why; a round pasted into it loads by itself, and Ctrl+Enter or Cmd+Enter loads what you typed.
- Wizard: Paste JSON in the companion's menu too, under Load new question round.
- Wizard: a button for each project, two to a row, over the list in Load, plus **All rounds** and **Other rounds**. A button shows only that project's rounds; All rounds shows them all, grouped. The button you picked last stays picked the next time Load opens, and a project with a new round has a dot on its button. Past eight buttons, View more shows the rest.
- Wizard: a green check after the title of a round with every question answered.
- Wizard: **Backups**, at the head of the list, folds open with Back up all rounds and Restore from a backup.
- Wizard: **Connect** on the heading of a project whose rounds name a folder the wizard doesn't have yet.

### Changed

- Wizard: Load's folders sit behind one button at the head of the projects, with a link mark and how many there are. It opens a small panel listing each folder with its path, Forget, and, when the browser wants your OK, Allow, and ends with **Connect a project**, which was Open a project folder. Escape or a click outside closes it.
- Wizard: a working folder shows nothing more. A folder that waits for your OK, is blocked, or can't be found has its own line above the project buttons, with a broken link and what's wrong, and a click on it opens the folders. The note about the browser asking again shows only under a folder that waits for your OK.
- Wizard: a round's row is two lines: the title, then how far you got and when. Its tagline shows when the mouse rests on the row, and so does Delete, which stays in view on a touch screen.
- Wizard: the paste box opens only when Paste JSON needs it, and its Load button and the dashed file box are gone. A file still drops anywhere on the page.
- Wizard: What the files look like waits behind a small i beside Load's title.
- Wizard: rounds with no project sit under **Other rounds**, last, where they were Without a project.
- Wizard: a round's row no longer says Saves in, and a project's heading no longer says Saves to its folder. The chip above the question still names the open round's folder.

## Wizard 0.13.2 and skill 0.13.1, 17 November 2026

Rounds are kept by what they're about; the folder only says where the answers are saved.

### Changed

- Wizard: Load puts the newest round first in each project, and the project with the newest round first. The open round's project no longer comes first.
- Wizard: project names match loosely, so `decision-wizard` and `Decision Wizard` are one project, shown the way people write it.
- Wizard: a round's project is what the round names: its project, else its product, and its folder's name only when it names neither. A round whose answers save into another project's folder says **Saves in** that project on its row, and a project's **Saves to its folder** counts only its own folder.
- Wizard: a folder is known by its own name, on the question's chip, in Load, and when the wizard asks for it, not by the project of the first round found in it.
- Skill: `project` names what the round is about, the same in Claude and Claude Code, and never comes from where the round is written. A round Claude Code writes into one project's folder about another project names the project it is about.

## Wizard 0.13.1, 17 November 2026

### Fixed

- Wizard: the companion's menu is never cut. It stays clear of the header and of the bar when they stay at the top, and inside the window; it opens the other way when only that way fits, scrolls when the window is too short for it, and nothing else on the page covers it. It keeps clear while the page scrolls, and closes once the companion has scrolled out of sight.

## Wizard 0.13.0 and skill 0.13.0, 17 November 2026

The rest of the Hero's Journey review, in one release.

### Added

- Wizard: **At stake**, a detail block for what is hard or impossible to undo, set apart from the notes with a lock, in the question's context and in popups.
- Wizard: **Answers below**, a button at the bottom of the window while a question's answers are wholly below it, with their count. It takes you to the answers and puts the keyboard on the first one; it never picks.
- Wizard: **Beside the answers**, a third choice for where the context shows, in Options under Answering. On a screen 1600 px wide or wider the context sits to the left of the answers and the page widens to at most 1400 px; on smaller screens, and on grouped rows, it stays before them. Before the answers stays the default.
- Wizard: the list beside the cards shows how many questions of each section are answered (8 of 9).
- Skill: `{"kind":"stake","text":"..."}` in `detail`, for what can't be undone once decided, at most one a question and only when it is true. The example round has one, on the payment providers.

### Changed

- Wizard: above the question, one line holds the section, the id, and the topic. The section's own row and the id in the card's corner are gone, so the card's text takes its full width. A round in a project folder keeps its project's row.
- Wizard: Back, Skip, and Finish now stay at the bottom edge of the window while the card is taller than the window, and settle under the card once you reach them.
- Wizard: the progress bar has a small flag where each section starts, green once the section before it is all answered, and a wizard hat on the question you're on. Its fill follows your answers section by section, so a question left open shows as a gap, and the current section's place shows beside it (Members 3 of 6). Brainstorms keep their bar.
- Wizard: the list's titles wrap to a second line instead of being cut. On screens 1440 px wide and wider the list is 280 px, and from 1600 px it is 300 px with the page at 1170 px.

## Wizard 0.12.0 and skill 0.12.0, 17 November 2026

### Added

- Wizard: **Load** keeps rounds by project. The open round's project comes first, then the one used last, with the newest round first in each, and rounds with no project last, under Without a project. Each project's heading shows its name, its count of rounds, how many are new, and Saves to its folder when its folder is connected. A heading folds its project to one line with the latest round's title; folded projects are kept in this browser, and a round arriving in one unfolds it. With no project at all, the list stays as it was.
- Skill: every round names its project in `config.project`: in Claude Code the repository, as before, and anywhere else the Claude Project the conversation is in, or the product or work the round is about, spelled the same on every round of that work. `config.folder` stays Claude Code's.

### Changed

- Wizard: a round is known by its title within its project for every round, not only rounds with a folder, so two projects can each have their own "Round 1". A round with no project still matches the saved round of the same title, so rounds loaded before keep their answers. A round's project is its `project`, else its `product`; rounds saved before 0.12.0 have theirs read once from what the browser keeps.
- Skill: `scripts/validate_round.py` asks for a project on every round and no longer asks for a folder beside it. The example round and both example brainstorms name a project.

## Wizard 0.11.8, 16 November 2026

### Added

- Wizard: Top bar, in Options under Look: Scrolls away (as before), Header stays, or Header and bar. Header stays keeps the round's name, Load, Save, and Options at the top of the window while you scroll; Header and bar keeps the progress bar under it too. The list beside the cards stays below it.

### Changed

- Wizard: the round's tagline is a second line under the title, and wraps instead of being cut short. The header grows by a few pixels. A phone still leaves the tagline out.
- Wizard: the title shows the round's project first, in gold, then a hyphen and the rest of the title, with a closing "Round 1" or "Brainstorm 1" smaller and in light grey. The project is the round's `project`, or else its `product`. A title that doesn't start with it gets it in front, and a round with neither shows its title as before. The browser tab keeps the plain title.

## Skill 0.11.0, 13 November 2026

### Added

- Skill: `scripts/validate_round.py` checks a round before Claude sends it: unique ids, titles that aren't questions, questions that end with a question mark, unique option labels, at most three cards, recommendations that name a real option or value, follow-ups whose `when` names a real option, table rows as wide as their columns, `needs_wizard` high enough for the question types, and no em or en dashes. It prints `ok`, or one problem per line, and skips brainstorms.
- Skill: `scripts/read_answers.py` prints a round's answers one line per id, with notes, rows, and follow-ups under it. Given a round with no answers yet, it reads the newest saved answers with the same title from the same folder. `--full` adds each question and the text of a picked card. Claude reads answers through it instead of reading the whole round file again.

### Changed

- Skill: `wizard-rounds/` stays out of git through its own `.gitignore` holding `*`. Claude no longer edits the project's `.gitignore` for it.
- Skill: a session working in a git worktree writes rounds to the main checkout's `wizard-rounds/`, since a worktree is deleted once its work is done. Before a new round, Claude looks there for earlier rounds on the same topic.

## Wizard 0.11.7, 11 November 2026

### Added

- Wizard: every answer, and every answer of a follow-up, has a small pen at its edge. A click on the pen picks that answer, stays on the question, and puts you in its note box. Ctrl+Enter or Cmd+Enter in a note box records the note and moves on, the way picking does. The pen turns gold on the picked answer once it has a note.
- Wizard: Shift with a number key does the same as the pen: Shift+2 picks the second answer and opens its note. The number keys alone still pick and move on.

### Fixed

- Wizard: number keys pick again after a click on an empty part of the page, such as the space beside a card. The click put the focus on the page's main area, where the keys didn't count.
- Wizard: typing a note no longer replaces the pen on the Add a note button with the word Note.

## Wizard 0.11.6, 1 November 2026

### Added

- Wizard: in Options, a companion's tile rocks on its feet while the mouse rests on it: a lean to the right, then left and right in turn, 12 degrees each way, about 1.4 seconds a full rock. It keeps rocking while the mouse stays, even after a click picks it, and eases back to standing when the mouse leaves. The None tile stays still, a tap on a touch screen doesn't start it, and with your system's reduce motion setting on, no tile rocks.

## Wizard 0.11.5 and skill 0.10.1, 30 October 2026

### Changed

- Wizard: Options is five sections that fold: Companion, Look, Answering (Wizard recommendations, where the context shows, and Number keys pick answers), Time (the round timer and the time estimate), and App and data (Install, Back up all rounds first, and Clear everything). A click on a section's heading folds or opens it. The gold dash before the heading turns into a plus while the section is folded, and a folded heading shows its settings after its name, such as "Dark, Normal". Each section stays as you left it in this browser; the first time, only Companion is open.
- Wizard: every On and Off pair in Options is one switch.
- Wizard: a note that explains a setting waits behind a small i after the setting's name, and opens in place under it. A companions folder that can't be read, or that the browser blocks, still says so in view.
- Wizard: the companion tiles are all picture. Five share a row, each companion fills its tile, and its name sits on a soft fade over its feet. None stays a tile. Add, and Create, which was Build, sit in the Companions folder row.
- Wizard: Stats is a small chart beside the close button at the top of Options. It opens your counts in a popup over the panel, and the Show stats button is gone.
- Wizard: while the Companion section is folded, your companion answers a change in Options from its place beside the cards instead of from its tile.
- Skill: the companion guide names Create, next to Add, where it named Build.

### Fixed

- Wizard: Clear everything now also puts Number keys, where the context shows, and the time estimate back to how they start. Before, they kept your old choices until the page was reloaded, and any change in Options saved them again.

## Wizard 0.11.4, 28 October 2026

### Changed

- Wizard: once your companion naps, it sleeps until you click it or its menu, or make a decision: an answer, a skip, a match in a bracket, or a choice in a brainstorm. Moving the pointer, scrolling, keys, and clicks anywhere else leave it asleep, where in 0.11.3 any of them woke it. While it sleeps it says nothing, and the round's clock waits with it: the time reads "Paused while Quill naps". A round that opens during the nap gets its greeting when your companion wakes. With no companion, coming back still starts the clock again.
- Wizard: on a grouped card, clicking your companion brings the grid up a moment later, and only while a row is still open. After the last row, the circles fade sooner, and a click doesn't bring them back.

### Fixed

- Wizard: clicking your companion fast for the dance showed the grid in its thought bubble. The dance now hides any thought.
- Wizard: the thought bubble's trail ran off to the right of your companion's head. It now curves down into it.
- Wizard: on a screen wider than 1500 px, your companion stood left of the middle of its column, so its bubbles and the speech bubble's pointer missed it. It now stands in the middle, under them.

## Wizard 0.11.3, 27 October 2026

### Added

- Wizard: your companion's lines are laid out to read at a glance. Each line is split into its sentences and shows in one of the shapes that fit it: as it is, or one sentence a line, and on a wide screen, now and then, with its number up in a thought bubble over your companion too. The shape changes from one line to the next. A long line arrives a piece at a time, 0.8 seconds apart, like chat messages; with your system's reduce motion setting on, it shows at once.
- Wizard: what the wizard fills into a line shows in bold, in your companion's color, with a small icon, the size of the words around it: the decisions ahead (a stack of cards), the time a round may take (a clock whose slice shows the minutes) and the time it took (a stopwatch), answers you picked (a check mark) and wrote (a quill), questions still open (an open circle), rounds finished (a trophy), decisions today (a sun), and answers about to be cleared (a warning sign). Counts are digits that stay on one line with their word, "7 decisions", even at the start of a sentence, and the estimate reads "9 min".
- Wizard: those words are green for Quill and slate for Swoop. A companion you made takes the strongest color in its idle picture, or its black, white, or grey when it has no real color, darkened until it reads on the bubble.
- Wizard: the estimate learns your pace. The time you spend on each question is kept, leaving out the minutes before a nap, and once you've finished three rounds the estimate follows your own seconds for each kind of question. Time estimate, in Options, has Follow my pace, on to start with, and Seconds for a plain question, to set your own; the other kinds keep their share of it. Before it has learned, the estimate starts from a real pace, about twice what it used to count. Quill and Swoop say when the estimate is yours: "About 12 minutes, at your pace." Backups keep the time per question.
- Wizard: Quill and Swoop have a line for a pick other than the one with the wizard hat, at most once every five minutes: "Ignoring my recommendation again. Noted."
- Wizard: on a number question, your companion thinks of the value in a thought bubble as you move the slider. The thought bubble floats over its head on a wide screen, and beside it under 1440 px.
- Wizard: in a bracket, each option knocked out goes with a line of its own, its name struck through: "Pears is gone." The next match's line replaces it.
- Wizard: on a grouped card, your companion's thought bubble holds a grid of faint circles, one a row, pale yellow while open and pale green once answered, filling in as you go. It comes up once you answer a row on a card of more than five, or when you click your companion on any grouped card, stays beside its lines until you leave the card, and fades a moment after the last row. A long card's circles are smaller, so the grid keeps its size. On a narrow screen it shows for a moment after each row.
- Wizard: a writing pose. Quill and Swoop take it while you type an answer of your own, a note, or an idea in a brainstorm, and go back once you stop. A companion you build can have one; without it, it stays as it is.
- Wizard: when your companion suggests calling another one in, that one peeks into the bubble, up over its edge and back, then settles. Call it in, and the one leaving waves goodbye as the new one steps up.
- Wizard: the builder has the new moments (Estimate, your pace; Against the hat; Knockout) and the writing pose among the pictures. Create with Claude still asks for the 14 poses.

### Changed

- Wizard: the bubble's words are aligned left everywhere, beside the cards and in the side column, where they were centered.
- Wizard: a line stays up 6 to 11 seconds by its length, where it was 4 to 9, and 13 with a button. A line waiting its turn is dropped after 45 seconds instead of 20, so longer lines don't push others out.
- Wizard: a remark that started on one question finishes after you move on, and what the next question brings waits for it: a grouped card's line comes after the remark, and after any line about your pick. Only the nudge to skip a question you've just answered is still dropped.
- Wizard: your companion naps after 3 minutes away instead of 4, with the yawn half a minute before.
- Wizard: the line for an answer the moment its question showed now comes within 6 seconds of it, where it was 2.

### Fixed

- Wizard: anything that says you're back wakes your companion from a nap: moving the pointer, the wheel, a key, a click or tap anywhere, or coming back to the window. Before, only a click or a key did, so the round's clock could stay paused while you read.

## Wizard 0.11.2, 24 October 2026

### Added

- Wizard: a `web+dwizard:` link opens the installed app from any browser or app, since a link clicked in one browser can't reach an app installed from another. The app registers the link type with the system (`protocol_handlers` in the manifest). The link names a round by its file and title (`web+dwizard:open/` and base64url JSON), and the wizard opens it from a connected folder that holds its file, else from its list, else says which folder to open once, or asks to be allowed into one it knows. Nullovation City's Wizard it opens rounds this way.

## Wizard 0.11.1, 24 October 2026

### Added

- Wizard: a link can open a round. The wizard's address with `#open=` and the round after it, as base64url JSON with `file`, `round` and `answers`, opens that round whatever was on screen: one already in the list opens with its answers, a changed version replaces it as Load would, and a new one comes in with the answers sent along. A round that names no folder saves into a connected folder that holds its file. Nullovation City's Wizard it opens its rounds this way.

### Changed

- Wizard: the installed app keeps to one window. In Chrome and Edge a link to the wizard opens in the app's open window, which gets it through its launch queue (`launch_handler`, `focus-existing`, in the manifest).

## Wizard 0.11.0 and skill 0.10.0, 23 October 2026

### Added

- Wizard: round 1's questions are a group chat on a phone. Each hat asks its question, then the sparks come, one at a time; answer in the box and the next hat types for a moment before it asks, or skip with Next question. Back goes to an earlier question, and the Left and Right arrow keys step through them. Your answers show in the chat with your companion's face, or You with no companion, each with Edit and Delete.
- Wizard: each idea on the council is a group chat too. The hats speak in turn, Cap last, and the next one types while you read; the arrow on the device names who's next. The buttons sit under the message showing, and fold into what you did once you move on. Past the last hat, the arrow carries on to the next idea, and Back from the first comment goes to the idea before.
- Wizard: the idea has its own card above the chat, with Rewrite, the ideas a merged one came from, and a cross to kill it that outlines the idea in red. A change you take, and your answer to a hat's question with the question beside it, stick onto the idea as strips of torn paper in the hat's color, light or dark with the theme, each with Edit and a cross to take it off.
- Wizard: round 2's aims card lists what else you told the hats: your round 1 answers that weren't ideas, each with the question it answered. A format change: round 2's `aims` can carry `said`.
- Skill: the test for an idea. A round 1 answer becomes an idea only when it names something that could be built or done; a goal goes to the aims, a concern to what to avoid, and anything else, such as a fact or a feeling, to `aims.said`, where extras can grow from it.

### Changed

- Wizard: an answer on the council moves the chat on to the next hat; taking a comment doesn't. Your companion says what you did in plain words ("Taking this as a change."), and a new idea or variant joins the new ideas below the chat. The box at the bottom writes a variant, or your answer once you press Answer it.
- Wizard: a comment counts as read once its message shows, and a hat with nothing to say stays quiet, greyed in the chat's header, instead of saying a built-in line.
- Wizard: Cap's recap of round 1 lists every question with your answers, or Skipped, then the suggestions you kept, hat by hat.
- Wizard: round 1's plan reads Questions, Suggestions, Recap, the list beside the cards groups the hats' questions under Questions, and the extras' own line, when Claude writes none, says "the hats had a few more ideas".
- Wizard: what you type in round 1's box stays there while you move about round 1's questions, and is kept as an answer to the question showing when you leave them.
- Wizard: the round table, with its seats, bubbles, and gold marks, is gone, and so are the council setting in Options (Round table or In a row) and the built-in lines for a hat with nothing to say.
- Skill: sparks are always questions; round 1 is described as questions the user answers or skips; the council's comments are written in the order the hats should speak, Blue last; and `read` means the hat's comments reached the user. `needs_wizard` is `"0.11.0"` on round 2.
- Skill: `references/brainstorms.md` no longer describes the wizard's screens, only what the user can do, so a new layout never needs a skill update.

## Wizard 0.10.1 and skill 0.9.1, 21 October 2026

### Added

- Wizard: the Context panel folds. Hide, on its header, folds it to one bar on that question, and Show brings it back. Every new question opens with its context showing, and a question you folded stays folded while the page is open.
- Wizard: a Context card in Options, with Before the answers, the default, or After the answers, where 0.10.0 put it.

### Changed

- Wizard: a question's context now sits between the question and its answers, so the framing, quotes, and notes come before the options. This holds for every kind of question and for follow-ups, each with its own context. Brainstorm cards keep their context where it was.
- Skill: no longer describes where the wizard shows things (the context, the title, the question, a recommendation's reason), so a change to the wizard's layout never needs a skill update. Rounds and answers are unchanged.

## Wizard 0.10.0 and skill 0.9.0, 17 October 2026

### Added

- Wizard: on the council, take a comment as a new idea, as before, or as a change to the idea. A change stays with the idea, under it in Changes you took, and goes back to Claude with it.
- Wizard: Answer it, under a comment that ends on a question. Your answer becomes a change to the idea, with the question it answers.
- Wizard: Rewrite, on the idea. Its words open in a box with the changes you took beside them; once saved, what you changed is marked against the original, struck words gone and highlighted words new. Back to the original undoes it.
- Wizard: Use as the idea's words, on Blue's "Closer to your goal:" version, which takes it whole as the idea's new words, marked the same way.
- Wizard: a hat can say up to four things on one idea. Its seat shows how many, and its bubble lists them, each with its own buttons.
- Wizard: merged ideas. Claude can merge cards from round 1 into one idea, and Show the ideas it came from lists them.
- Wizard: Leave it to Claude, on the order card once you've moved something, gives the order back.
- Skill: round 2 merges cards that belong together into one idea, keeping every card it came from; a hat can say several things on one idea; and the skill reads the changes, answers, and rewrites that come back, taking each idea as you left it.

### Changed

- Wizard: each hat talks in its own color, in its card's line, its sparks, and its council bubble, in place of the plain white bubble.
- Wizard: the order card says it starts in the council's order, and that Claude orders the ideas when you leave it as it is.
- Skill: round 2 needs wizard 0.10.0; round 1 still needs 0.9.0.
- Skill: after round 2, every card that survived counts as wanted, the hats' suggestions and extras included. The decision round asks only what your rewrites and answers leave open, and asks what only you know, such as which of your games, with a typed answer.

### Fixed

- Wizard: passing the order card no longer counts as setting the order. Before, Next or Finish there sent the order back as yours even when you hadn't moved anything.

## Skill 0.8.1, 17 October 2026

### Changed

- Skill: on the council, every hat hands you something to use on the idea, never a remark about it. Blue sharpens: written last, one line that starts "Closer to your goal:" with the idea changed to serve your goals better and the best of the other hats folded in, ready to take whole. White grounds: known pitfalls, technical, UX, or game design, that bear on the idea, saying where each is known from. Red names a feeling, then changes the idea to cause it, for the person who'll use the thing. Yellow grows the idea, or names the next idea it unlocks. Black's cracks and Green's twists stay as they were.
- Skill: a comment that could sit under any other idea unchanged isn't written. That hat stays silent and says its own short line.
- Skill: before writing each round of a brainstorm, Claude searches the web for what's known about the topic, where web search is available, and White names where each fact was found.
- Skill: ordering what survives round 2 is up to you. The order card starts in the order Claude suggests; leave it as it is and Claude orders the ideas itself and starts the decision round from its own top, without asking you to rank anything.
- Skill: both brainstorm examples follow the new council and name White's sources.

## Wizard 0.9.1, 16 October 2026

### Changed

- Wizard: Sleep, with a Zzz, takes the place of Next open question in the companion's menu. It puts the companion to sleep right away, as a long time away does, and stops the round's clock until you wake it with a click or a key. While the companion sleeps, the menu leaves Sleep out. The question list beside the cards already jumps to any open question.

## Wizard 0.9.0 and skill 0.8.0, 14 October 2026

### Added

- Wizard: brainstorms in two rounds, replacing 0.8.0's one-file brainstorm. A brainstorm is for finding ideas; details and ways of doing them are left to rounds.
- Wizard: round 1 runs in three passes. Your turn: each hat asks one question and shows nothing else, and one box under the question drops each card into the grid below with Enter. Sparks: a hat's questions that might set off ideas, each with its own box, and a card written under a spark remembers it. Suggestions: your cards under the hat first, then up to four from the hat, with a box to add one more; Blue's are other paths to the same goal. Blue's recap shows what's standing, hat by hat, with counts.
- Wizard: kill replaces the star. Every card, yours and the hats', has a cross. A killed card crumples into a faceted paper ball and is tossed into the bin in the top bar, which shows the count and opens a panel listing every killed card with its hat and Restore. With reduced motion it fades instead. Your own cards can be edited too.
- Wizard: round 2. Blue opens on your aims, your goals and what you want to avoid, with the plan. Then the hats' extras, grouped by hat, to kill or keep: a kept extra comes to the council in the same round, a killed one never does. Then the council, one idea at a time, with the six hats around it: a gold mark on each hat with something to say, its comment in a bubble when you open it (hover or click), a green check once it has been open three seconds and counts as read, and Take it as an idea. A hat with nothing to say has no mark and says a short line of its own. Under the idea: Add a variant of your own, and Kill this idea. Last, your order: every idea that survived, with what you took or added, moved by its drag handle or its arrows.
- Wizard: nothing typed is lost. Text left in a box, or an edit left open, is kept as a card when you move to another card, however you get there.
- Wizard: a Brainstorms card in Options, with The council: Round table (the default, three hats on each side of the idea, and on a phone three above and three below) or In a row (under the idea).
- Wizard: what goes back to Claude: every card you wrote, by pass and by spark, every kill, the comments you read, what you took and added, and your order, with whether you set it.
- Skill: `references/brainstorms.md`, rewritten for the two rounds: the cast's jobs at each step, the spark rule (a spark names a direction, never the idea), writing round 1, writing round 2 from round 1's answers (your goals and concerns into the aims, every idea that survived as you wrote it, the extras, and the council, where White and Black end on a question and a hat with nothing to add stays silent), both rounds' answers, and what comes next. `references/example-brainstorm-round2.json` is a complete round 2.
- Skill: when a decision round comes back with a question left open and a note saying you're unsure, Claude offers a brainstorm on that one question, in one line.

### Changed

- Wizard: the hats' labels follow their new jobs: Blue the point, White realistic, Red human, Yellow the dream, Black caution, Green twists.
- Wizard: Load shows which round a brainstorm is ("Brainstorm, round 1") and counts cards seen. When a brainstorm has no tagline, the one under the title says which round it is. What the files look like, in Load, describes both rounds.
- Wizard: 0.8.0's brainstorms are retired. A file made for 0.8.0 no longer loads, and the wizard says why. One already in your list stays there, marked as made by an older wizard, with its answers ready to copy, and a backup holding one still restores it.
- Skill: `references/example-brainstorm.json` is now a round 1. Round 2 comes without asking once round 1 is back, and after round 2 the decision round names the brainstorm in its tagline and starts from the top of your order. The description and the compatibility line name wizard 0.9.0 for brainstorms.

## Wizard 0.8.0 and skill 0.7.0, 14 October 2026

### Added

- Wizard: brainstorms, a new kind of file. A brainstorm looks at one topic through the Six Thinking Hats, one card per hat. Blue opens with the focus, the plan, and the topic's context in full. White (facts), Red (feelings), Yellow (benefits), Black (caution), and Green (new ideas) follow in the order Claude picked, and Blue closes with what you starred and the next steps. Each card says what its hat's kind of thinking is.
- Wizard: the cast. A character wears each hat at the head of its card, with the hat's name first and the character's name beside it: Cap, the capybara (Blue), Tally, the owl (White), Ruby, the fox (Red), Sunny, the bee (Yellow), Pebble, the tortoise (Black), and Doodle, the chameleon (Green). Each says the line Claude wrote for it, and has three poses: speaking as its card opens, pleased when you star one of its ideas, and still.
- Wizard: on a hat's card, its ideas are sticky notes. Star what matters, add a note to any idea, and add ideas of your own: they start starred, up to 20 a hat, and Enter adds one while Shift+Enter starts a new line. When a hat asks you something, the answer box is on its card. Next marks the hat as seen; the plan on Blue's first card and the list beside the cards jump to any hat. Nothing is picked and nothing is recommended.
- Wizard: the brainstorm's summary shows what you starred and wrote under each hat, with the answers JSON. Everything goes back to Claude, the ideas you didn't star too.
- Wizard: brainstorms sit in Load with the rounds, marked with a hat and Brainstorm, with how many hats you've seen. They save, back up, restore, and work with project folders as rounds do, and files go out in the brainstorm's own form. A new version of a brainstorm keeps your stars and notes on ideas whose words didn't change, your own ideas, and your answers. What the files look like, in Load, describes a brainstorm.
- Skill: brainstorms. `references/brainstorms.md`, read only when a brainstorm is sent or answered, has the format, the cast and their voices, how to write each hat, how to deliver it, what comes back, and what to do next. `references/example-brainstorm.json` is a complete brainstorm.
- Skill: on a hard open question with no clear options yet, Claude offers a brainstorm in one line, and sends one only when you ask. After a brainstorm, Claude sums up what you starred and sends anything left to decide as a decision round.

### Changed

- Wizard: while a brainstorm is open, the companion keeps its faces but says nothing, so the hats do the talking. Brainstorms don't count in stats.
- Skill: the description covers brainstorms, and the compatibility line names wizard 0.8.0 for them.

### Fixed

- Wizard: on a phone, the question list could make the whole page scroll sideways. It now scrolls inside itself.

## Wizard 0.7.5, 13 October 2026

### Added

- Wizard: a Keys card in Options, with Number keys pick answers, On or Off. It's on from the first visit.
- Wizard: Skip to the question, a link at the top of the page that shows when you press Tab.

### Changed

- Wizard: on a screen under 1440 px wide, the companion no longer takes a row above the cards. Beside the question list it stands under the list, and stays in view as you scroll. On a narrower screen it stands beside the progress bar, and its lines show over the bar. The cards start 72 px higher, and over 100 px higher on a phone. The companion's menu opens below it, or above it where there's no room below.
- Wizard: focus follows your answers. After a pick, focus moves to the next question, or to the follow-up the pick opened. After a bracket pick it moves to the next match, and after the last one to the winner. Back, Skip, Next, Next open question, and the question list take focus to the question. Closing a popup, the custom answer, a notice, Options, or the builder gives focus back to where you were.
- Wizard: number keys pick only while you're on the question, never from the question list, the header, or the companion.
- Wizard: a number typed into a number question that the question doesn't allow moves to the nearest allowed value, and Enter records it only on a second press, once you've seen it.
- Wizard: in the builder, Start from has a Start from it button, so moving through the list copies nothing until you press it.
- Wizard: a companion line with a button, like Skip for now, stays while you hover it or the button has focus, and when the line ends its button goes with it. A toast stays while you hover it, and a longer message stays longer.
- Wizard: in the question list, an open question is a ring and an answered one a dot, so they differ by shape as well as colour.
- Wizard: on a phone, the round's title wraps instead of being cut off.
- Wizard: in Options, rows that need a companion, or speech bubbles, say so under their name instead of fading.

### Fixed

- Wizard: screen readers now hear the question as a heading, which answer is picked, which question a set of answers belongs to, which row a grouped-row button or note is for, the position of a ranked item after a move, a number with its unit, each bracket match and who beat whom, and the current question in the list with whether it's answered. Arabic and Hebrew text is marked with its language.
- Wizard: what changes out of sight is said once: a grouped row's answer and count, a new notice, a mood added in Create with Claude, and a number moved to an allowed value. The notices list is no longer read out in full on every change.
- Wizard: the context popup is named, keeps focus inside, and gives it back when it closes. The companion's menu opens with the arrow keys, has Home and End, reads the round's time, and, when it opened on hover, no longer takes keys from where you are.
- Wizard: contrast. Muted and amber text in the light theme, red buttons in the dark theme, placeholders, focus rings in the light theme and on the header, and the hat on a picked answer all reach WCAG AA.
- Wizard: the builder fits narrow screens and 400% zoom, and its moment descriptions wrap instead of being cut off. Two quotes side by side fit a 320 px screen.
- Wizard: a key wakes the napping companion, as a click does.

## Wizard 0.7.4 and skill 0.6.3, 13 October 2026

### Changed

- Wizard: the Create with Claude prompt is your description alone. It no longer adds the wizard's list of poses, moments, and line counts: the d-wizard skill knows all of that. The fold that showed it is gone, and what Copy prompt copies is exactly what the panel shows.
- Skill: `references/companions.md` describes the prompt as it now is: the description only, with everything else in that file.

## Wizard 0.7.3 and skill 0.6.2, 12 October 2026

### Added

- Wizard: **Create with Claude**, a button in the companion builder for a new companion. It opens a panel in the builder's place where you describe the companion: its name and the few words after it (shared with the builder), a title (a role or nickname for its lines), the language of its lines, its look, an art style with suggestions, details for any of its 14 poses, a sound it makes, and up to three moods, from suggestions or your own words. A prompt under the fields follows as you type. Copy prompt copies it with what the wizard needs, read from the wizard itself: the folder, the frame, the poses, and all 43 moments with their placeholders and line counts. A note says Claude needs the d-wizard skill 0.6.2 or later, and copying reminds you that you can add reference pictures. Back to the builder keeps what you wrote until the builder closes.
- Wizard: a companion's zip, dropped on the wizard or on the builder, is opened in the page and goes through the same question as a dropped folder. Only the one folder in the zip that holds a companion is read; files a computer can't name and the zip tools' own extras are left out; a zip with two companions, a password, damage, or more than 5 MB inside is turned away with the reason.
- Skill: `references/companions.md` reads the wizard's prompt (the prompt's own rules come first), uses the title, sound, mood, language, and any reference pictures, draws only original characters, writes the description into `companion.json` as `brief`, checks the folder before handing it over, and tells you to drop the zip on the wizard as it is.

### Changed

- Wizard: over the builder, the question to add a companion says it closes the builder, starts on neither button, and keeps the builder still while the companion is copied. A companion's folder dropped on the Create with Claude panel goes to that question, and pictures dropped on it go to the builder.
- Wizard: the drop overlay mentions a companion's zip.

## Wizard 0.7.2 and skill 0.6.1, 12 October 2026

### Added

- Wizard: the companion builder. **Build** in the Companion card of Options opens a workshop over the wizard for making a companion by hand: a tile for each of the 14 poses, where you choose or drop a picture and see which pose a missing one borrows; a stage that plays greet, pick, skip, milestone, warn, error, finish, the nap, and the dance with your pictures and lines; and every moment the companion can speak in, grouped, with a box per line, an example line, how many lines it needs, and the placeholders it can fill in as buttons. Start from copies Quill, Swoop, or one of your companions to begin with. The size against the 5 MB limit shows as you go, and Save says what's missing until the companion can be added. Save writes the folder into your companions folder and switches to it.
- Wizard: **Edit** beside each of your companions in the Companion card opens it in the builder. Save writes your changes back into its folder, leaves pictures you didn't change alone, and keeps any files and lines the builder doesn't show.
- Skill: `references/companions.md` gives the recommended number of lines for each moment (five for most, two for warn, one for speed, the recaps, open_go, and the Options moments), so a companion Claude makes has as many lines as each moment needs, and mentions Edit and Build when handing a companion over.

### Changed

- Wizard: closing the builder with changes not saved asks first. While the builder is open, the companion beside the cards keeps still and quiet, and pictures or a folder dropped on the page fill the poses their names match instead of adding a companion.

## Wizard 0.7.1, 12 October 2026

### Changed

- Wizard: Add, with no companions folder yet, asks only for the companions folder. If the folder you pick already holds companions, they show at once and that's it; only an empty folder goes on to ask for the companion to add.

### Fixed

- Wizard: picking your companions folder when asked for a companion's folder now says it's your companions folder, whose companions are already there, instead of saying it isn't a companion.

## Wizard 0.7.0 and skill 0.6.0, 9 October 2026

### Added

- Wizard: your own companions, in Chrome and Edge on a computer. Each is a folder of pictures, one per pose, with `companion.json` for its name and lines, inside one companions folder you pick once in Options. Add one with Add in the Companion card, or by dropping its folder on the wizard: the wizard shows it, asks first, then copies the folder in and switches to it. A folder you put there yourself joins by itself, and the folder is watched, so changes show within seconds. Remove deletes a companion's folder after asking.
- Wizard: a companion's poses can be drawings (SVG) or pictures (PNG, WebP, or GIF). Only the idle pose is needed; a missing pose borrows another. Small pixel art keeps its hard edges. Its lines can be in any language, and a right-to-left line reads right to left in the bubble.
- Wizard: a red notice for each folder in the companions folder that can't be added, saying why.
- Skill: `references/companions.md`, read only when you ask Claude for a companion: the poses, the frame, `companion.json`, every moment a companion can speak in and what it can fill in, and how the companion reaches you.

### Changed

- Wizard: the Companion card in Options shows each companion as a tile with its picture, with Add, None, and Hide for Quill and Swoop.
- Wizard: where folders can be opened, the drop overlay mentions a companion's folder.

## Wizard 0.6.3, 9 October 2026

### Added

- Wizard: new lines for Quill and Swoop. Most moments a companion speaks in a round now have five lines, and the companion picks one at random each time, never the same one twice in a row. A few moments keep fewer lines on purpose, such as the recaps after a round.

### Changed

- Wizard: when every question has an answer, the companion no longer says so. Go to first open shows "Nothing open. Every issue has an answer." under the summary's buttons, as it did with no companion, and Next open question in the companion's menu is greyed out.

## Wizard 0.6.2, 8 October 2026

### Changed

- Wizard: the questions the wizard asks you, like picking a project's folder or Clear everything, have a band across the top: green for a calm question, red for one that clears or replaces something. The band holds an icon, the title, and a Close button. Close answers nothing, as Escape does.
- Wizard: Options is in cards: Companion, Round timer, Recommendations, Look (theme and text size), Stats, App, and Saved data. The version sits in a footer that says options stay in this browser.
- Wizard: toasts and notices share one card look, with a tile for what each is: green for done or for news, gold for something that wants you, red for a problem. On a wide screen, notices sit above the list of questions instead of over the bottom of the page. On a narrower one they stay at the bottom, with toasts above them.

## Wizard 0.6.1 and skill 0.5.1, 7 October 2026

### Added

- Wizard: Open a project folder, in Load. Pick a project's `wizard-rounds/` folder and the wizard connects it, with no round loaded first, and opens the newest round in it that has no answers yet. The rounds in the folder name the project. A folder with no rounds from Claude Code, or a project's root with `wizard-rounds/` inside it, gets a short note and Pick again.

### Changed

- Skill: a project's `wizard-rounds/` folder is Claude Code's. Everywhere else, Claude included when it can reach your folders, a round comes to you as a file in the conversation, without a project or folder, and never lands in one of your folders.

### Fixed

- Wizard: a number pressed with Ctrl, Alt, or Cmd no longer picks an option. Ctrl+2, the browser's key for its second tab, used to record option 2 on the way.

## Wizard 0.6.0 and skill 0.5.0, 7 October 2026

### Added

- Wizard: project folders, for rounds Claude Code writes. A round can name its project and the folder its file is in. When one loads, the wizard says which project it's from and where it will save, and asks you to pick that folder once. It checks that the folder holds the round, then remembers it for the project. Chrome and Edge on a computer.
- Wizard: answers save themselves. With the folder connected, every answer and note is written into the round's file a moment later, in the saved-file form. A chip beside the section names the project and says when it last saved, and the summary says where the answers are. A round you haven't touched stays exactly as Claude wrote it.
- Wizard: new rounds open by themselves. A round that lands in a connected folder opens right away. While you're partway through another round it waits in Load instead, with a notice, a count on the Load button, and a New mark in the list. A corrected version of a round you already have arrives the same way, and the answers to questions that didn't change stay. When answers would be cleared, the new version waits for your look instead, with Review on the round, and nothing is saved over Claude's file until you've chosen.
- Wizard: Load lists the project folders the wizard has, each with its state, Allow when the browser wants your OK again, and Forget.
- Skill: a round written into a project's `wizard-rounds/` folder names the project and the folder, in `config.project` and `config.folder`, and Claude reads the answers from the round file once you say you've answered.

### Changed

- Wizard: a round's title is its identity within its project, so two projects can each have a round with the same title. Rounds with no project behave as before.
- Wizard: Save writes into the project's folder when the round's folder is connected.
- Wizard: with several wizard pages open, each page follows the rounds another one adds or deletes, and the answers given there to the round it has open.
- Skill: the message around a round can be three short sentences, and a round in a project folder is handed over without asking for a paste back.

### Fixed

- Wizard: a bracket you were partway through is kept when a new version of its round loads, as long as its question didn't change.
- Wizard: Clear everything no longer waits for other open wizard pages to let go of the stored file handles.

## Wizard 0.5.1, 6 October 2026

### Fixed

- The app's identity. The manifest's `id` was written as `./`, which browsers resolve against the site's root, so the installed app was identified as https://abdurrahmankh.github.io/ instead of the wizard's own address. The field is gone, and the identity is now the wizard's address. An app installed from 0.5.0 is a separate entry: uninstall it and install again.
- The service worker no longer refuses to install when one of the icons can't be fetched; only the page itself must be there.

## Wizard 0.5.0, 6 October 2026

### Added

- Back up and restore every round. Back up all rounds, in the Load panel and next to Clear everything in Options, writes every round in the browser with its answers to one file, each round in the saved-file form. Loading that file in any copy of the wizard adds the rounds that are missing, updates the ones the backup has a newer copy of, and asks before touching a round that changed here after the backup was made.
- The hosted wizard installs as an app, with its own window and icon, on computers and on Android. It opens offline, and whenever you're online it loads the newest version. Options gains an App section with an Install button where the browser offers one. This adds `manifest.webmanifest`, `sw.js`, and `icons/` next to `index.html`; local copies of the page work as before.

### Changed

- Dropping, choosing, or pasting a backup loads it like any other file.

### Fixed

- Clear everything also resets Wizard recommendations in the open page, not only after a reload.

## Wizard 0.4.0 and skill 0.4.0, 5 October 2026

### Added

- Wizard: ranking questions. Drag the rows into order by their handles, or move them with the up and down arrows on each row, by mouse, touch, or keyboard. Record this order saves the order, and the answer comes back as a list, best first.
- Wizard: number questions, with a minimum, a maximum, a step, and a unit. A slider shows where the value sits in the range, and a box beside it takes the exact value, which snaps to the range and the step. Record saves it, and the answer comes back as a number with its unit.
- Wizard: bracket questions, to pick one of 4 to 32 options. Options face off in knockout pairs, in the listed order, with a line such as "Match 3 of 7, round 2 of 3" and keys 1 and 2 to pick. After the last pick, the bracket stays on screen with the winner and every match, Next moves on, and Run it again starts it over. The answer comes back with every match.
- Wizard: recommendations on the new types. A ranking starts in Claude's order and a number on Claude's value, with the hat and the reason above them; on a bracket, the hat marks the recommended option in every match it plays.
- Skill: the three question types, with guidance on when to use each, and rounds name wizard 0.4.0 only when they use one of them.

## Wizard 0.3.0 and skill 0.3.0, 5 October 2026

### Added

- Wizard: a note on every question. A pen under the answers of every question and follow-up opens a note, so a pick can keep a condition ("B, but only for clans over 20 members"), and a question you leave open can still carry your view. Notes come back as `comment`, the field grouped rows already use, and show under their answers on the summary.
- Wizard: Wizard recommendations. When a round recommends an option, a small wizard hat marks it, with "I recommend this because..." under it when there's a reason. It shows on plain options, cards, follow-ups, and grouped rows, and picking still moves on. A Wizard recommendations switch in Options turns it off; it's on from the first visit.
- Wizard: rounds can name the wizard version they need, in `config.needs_wizard`, and the wizard keeps it with the round.
- Skill: recommendations, with `recommend` and `because` on questions, follow-ups, and grouped rows. Claude recommends wherever it has a view, with a reason whenever it has one.
- Skill: every round names the wizard version it needs, and the skill reads notes: a note next to a pick is part of the decision, and a note on an open question works like Discuss.

### Changed

- Wizard: grouped rows call their pen comments notes, to match.
- Wizard: a round is refused if its recommendation names an option it doesn't have.

### Fixed

- Wizard: opening a saved file whose only changes were follow-up answers now loads them, instead of saying the file matches what the browser already had.

## Wizard 0.2.1, 5 October 2026

### Changed

- Grouped questions keep their rows readable. When the answer buttons would squeeze a row's text into a narrow column, the buttons move under the text and the text gets the full width.
- Stats are back in Options, behind a Stats button: decisions made, decisions today, rounds finished, answers you wrote, and the fastest round, counted in this browser.

### Fixed

- A companion line about a question now ends when you leave that question, instead of playing on.

## Wizard 0.2.0 and skill 0.2.0, 5 October 2026

### Added

- Wizard: a question line. The title shows small, as the topic, and the question shows large under it. The sidebar and the summary keep the title, and the answers export carries the question after it.
- Wizard: a Context panel under the answers, with the framing, quote cards (two sources side by side), notes, links, and a button for each popup.
- Wizard: several popups per question, redesigned, with colored tables and quote, note, and code blocks.
- Skill: every question gets a plain question line, under a title that names the topic and is never a question.
- Skill: decisions stay decided. A pick, a typed answer, or a position stated in a comment is never asked again.

### Changed

- Skill: context stays in full. The skill judges what each question needs, keeps quotes that are important to understanding it, and splits longer material into labeled popups. Needs wizard 0.2.0.

### Fixed

- Wizard: number keys no longer answer behind an open popup, and a click outside closes it.
- Wizard: lines that open with an Arabic term in brackets, like "[القهوة]: most Qahwa wins", read in the right direction.

## Skill 0.1.1

### Added

- In Claude Code, opens the hosted wizard after the first round of a session.

## Skill 0.1.0

### Added

- Points anyone without a wizard to the hosted page.

## Wizard 0.1.0

### Added

- First stamped version: a library of rounds kept in the browser, Load and Save for round files, the Quill and Swoop companions, option cards, follow-up questions, a round timer, and light and dark themes.
