# Changelog

HUD's versions, newest first. A version once released never changes: a change ships as a new version.

## 1.7.1

- **Auto no longer stays stuck when one of his clips stalls.** A clip whose video stopped without reporting an end or an
  error kept him on it, so he could go on greeting you while an approval waited. What waits on a clip (the end of his
  greeting or his celebration, or the next clip) now waits its length and 3 seconds more, and then he moves on.

## 1.7.0

The menu's sub-entries, on Theme SDK 1.8.0: HUD now needs SDK 1.8.0, and `engines.sdk` moves from `^1.6.0` to `^1.8.0`.
Under a theme that asks for `^1.8.0` the host leaves the Agent Management and Knowledge Base pages' own tab rows out, so
the rail and the phone's menu are how you reach Org Chart, Skills and the Knowledge Base's sections.

- An item with sub-entries (Agent Management, Knowledge Base) is a group in the rail: its name links to its first
  sub-entry, a 44 px toggle beside it (`+` and `−`; `aria-expanded`, `aria-controls`, named "Show <item> pages" or "Hide
  <item> pages") opens and closes the list and does nothing else, and the sub-entries stand nested under it on a hairline,
  one size down. A shut list stays in the page, hidden, so the toggle's `aria-controls` always resolves.
- The sub-entry that is the page takes the rail's page marker: `aria-current="page"`, the accent and the 2 px bar. The item
  that holds it takes the accent text alone (no fill, no bar), and a screen reader hears ", current section" after its name.
- A group opens by itself while it is the active item. Your toggle wins while you move between its own pages; going to
  another item drops it, so the group opens by itself when you come back. Opening one group never shuts another. The
  choice is kept for the view only, never stored.
- The phone's menu draws the same groups, every name, toggle and sub-entry 44 px high; a sub-entry followed shuts the menu,
  the toggle leaves it open. With the rail hidden (MENU), the groups are inert with it.
- An item without sub-entries is drawn as before.

## 1.6.0

What a reply carries, under each of Auto's replies, as Studio draws it, on Theme SDK 1.6.0 (`engines.sdk` `^1.6.0`):
the `cards` area's `ReplyExtras` and `replyWordsAreInExtras`. HUD needs Automatos with theme SDK 1.6.0.

- The host's cards in AUTO's row: the "Connect <App>" card when Auto asks you to connect an app, the calibration card
  when he checks what he has learned about you, and the follow-up lines when he offers to follow up. They sit after
  the host's ticket and withdraw cards and before the receipts and the SAY chips, in the column the host's cards use,
  on the desktop and in the phone's last exchange. HUD still draws the day's brief, the suggestions and the SAY chips
  its own way, so the host leaves those out. A card the host adds there later shows up with no new HUD.
- On the conversation's newest message only, the calibration card's Something's off sends through the message box's
  own send, as a SAY chip does.
- When one of those cards holds the reply's words (the calibration card does), the row no longer draws them as well,
  so they show once.

## 1.5.0

Talk to one agent, and Studio's modes, in HUD's own chat, on Theme SDK 1.5.0 (`engines.sdk` `^1.5.0`): the chat
controller's `agentId`, `chooseAgent`, `planMode` and `setPlanMode`, and a roster agent's `configuration`.

- CODE, PLAN and MISSION under the message box, between the box and its keys, as HUD's chips: square outlines, mono
  capitals, 32 px high, in a group named Modes. CODE is a link to the host's chat with the code canvas
  (`/chat?repo=.`) and MISSION one to Missions (`/assignments?tab=missions`), each with a title saying where it goes.
  PLAN is a toggle (`aria-pressed`) on the host's own Plan switch, the one Studio's Plan button and a `/chat?mode=plan`
  link set, lit in the accent while on; the next message goes with Plan.
- The agent picker, first in that row: a chip naming the agent the box talks to ("Talking to Auto" to a screen
  reader), opening a list of Auto and the active agents that can run. A choice makes the next message go to that
  agent, names the box "Message <agent>" and gives it the focus; one the host refuses changes nothing; Esc shuts the
  list. A session agent (its runtime the CLI) is a link to its session (`/chat?agent=<id>`), tagged SESSION, never a
  choice.
- AGENTS' rows act on the core screen: a row of an agent that can run makes the box talk to it (pressed while it
  does), and a session agent's row links to its session; the other rows only say.
- On the phone, the same row sits in the dock under TYPE · HOLD TO TALK · STOP at the 44 px tap size, whether TYPE has
  the box open or not; choosing an agent opens the box on it.
- `/chat`'s `keepCorePage` adds `agent`, as core keeps its own chat page for an agent link, so the frame shows Auto in
  the rail's dock there, as on every page HUD's core screen isn't drawn.

## 1.4.0

More room to work, on the same Theme SDK (`engines.sdk` stays `^1.4.0`):

- MENU hides the side rail: first in the desktop's top bar, HUD's MENU button (as the phone's), which slides the rail
  out to the left and gives the page its width, and shows it again. It says whether the rail shows (`aria-expanded`)
  and names it (`aria-controls`); hidden, the rail is inert and Auto in its dock is his still; the slide is instant
  under reduced motion. Remembered for the account in this browser (the SDK's
  storage area, `hud-rail-hidden`); where the host keeps no theme state, for the page.
- HIDE AUTO folds the core away: beside the state chip, in Pause Auto's old place, on the desktop and the phone. The
  rings and Auto slide up into a bar as wide as the core that keeps the state chip, and SHOW AUTO brings them back
  down. Folded, the rings stop and Auto is a hidden still, so the fold is the core's WCAG 2.2.2 control (hide); the
  slide takes 240 ms, instant under reduced motion. It says whether the core shows (`aria-expanded`). Remembered as the
  rail is (`hud-core-folded`).
- Pause Auto is gone from the core: HIDE AUTO stops his motion there. The rail's dock, on the other pages, keeps its
  Pause Auto.

## 1.3.0

More of Proactive Auto, on Theme SDK 1.4.0 (`engines.sdk` stays `^1.4.0`): a message's parts in HUD's own chat (the
SDK's `knownParts`), the row Auto is reading (BriefVoice's `onSpeakingRow`) and the brief's thumbs (`useRateBrief`).

- SAY chips: the answers Auto offers when he asks you to choose (a message's `reply_chips@1` part), under his last
  message, as `SAY` and each answer in quotes as a square outline chip, 44 px high. A tap sends the chip's words as your
  message, as Send does; a send the chat refuses (no host AI label on the page) leaves them as they were. Once a newer message
  exists, yours or his, they are gone, and an earlier message never shows any. Each is named "Reply: <chip>", the words
  it shows, as the host names its own chips, and the words carry `data-ai-generated`. They are never spoken: HUD calls
  no speech API and they are in no live region. On the desktop they sit in the transcript at three, two and one columns
  (hidden with it while BRIEFING stands in its slot), and on the phone in the last exchange.
- The brief as a message: the day's brief Auto posts into the conversation (a `brief@1` part) is drawn in his row in
  his words' place, a HUD panel titled BRIEF with the brief's day: the greeting, his Read (the message's own words, drawn
  once, never a second time), and the brief's sections as BRIEFING draws them, every row numbered, Start on a
  suggestion's row. Listen and the thumbs stay in BRIEFING, on the day's brief the host holds.
- A suggestion in the conversation: a suggestion Auto posts (a `suggestion@1` part) is a card in his row, `▸ AUTO
  SUGGESTS` with its title and detail as Auto's words and START and HIDE as the `▸ NEXT` line's SAY chips. It is drawn
  from the SDK's `useSuggestions`, never from the thread, so only while that suggestion is open and the viewer's;
  started, "Started. Auto is on it." stands in its place for 4 seconds, then it is gone. Never spoken: Auto's words are
  in no live region (only HUD's started and refused lines are statuses, as on the `▸ NEXT` line).
- `▸ NEXT` skips any suggestion the screen already shows with its own Start: BRIEFING's, and the conversation's (its
  suggestion cards and its brief's rows) while the transcript shows; on the phone, the last exchange's. One suggestion
  never shows twice.
- BRIEFING built in time with speech: while the host's Listen reads the brief, a row is drawn once Auto reaches it,
  fading and rising 4 px into place, with `▸` beside the number of the row he is reading (the row the host's Listen marks
  `data-voice-row`, announced as current); the rows he has read stay. Under the reduced-motion setting, or with the
  look's motion off, every row is drawn at once and only the marker moves. Once he stops, every row is plain again.
- The brief's thumbs in BRIEFING's footer: USEFUL and NOT USEFUL, through the SDK's `useRateBrief` (the brief's
  `state_hash`, up or down). One rating per brief per viewer: rated, the thumb given stays pressed and neither takes a
  press again; the rating shown is the one the server keeps for this person (`useRateBrief(state_hash).rating`, the one
  the host's own brief card shows too), so it is the same in every browser; a refusal says why and can be tried again;
  a new brief is rated afresh.

## 1.2.1

Runs on Theme SDK 1.4.0 (`engines.sdk` `^1.4.0`). Nothing HUD draws changes.

## 1.2.0

Proactive Auto, on Theme SDK 1.3.0's proactive area (`uses` names `proactive`; `engines.sdk` stays `^1.3.0`):

- BRIEFING: the day's brief (the SDK's `useBrief`), once the host has it. Its greeting, the host's Listen (the SDK's
  `BriefVoice`: core reads the brief in Auto's voice with its AI caption and Stop; HUD never speaks) with `▸ SPEAKING`
  beside it while Auto reads, and the brief's sections with their labels and exact counts, every row numbered across
  the brief as Listen numbers the titles, each with its why, its time and its state as a glyph and a word, and its
  action named by the row: a link where it opens, or Start on a suggestion's row, which then says "✓ Started" in its
  place. A section the brief folded shows the rows it carries under its exact count: Brief@1 holds no hidden rows, so
  there is no "Show N more" to open. Where it stands: the right column at three columns, the column TODAY is in at two, and the transcript's slot
  at one column and on the phone (unless a card in the conversation waits for you). It folds back into TODAY and NEEDS
  YOU after 60 seconds (held while Auto reads it or the focus is in it), or at once on any press outside it, Escape
  anywhere; Tab never folds it. Folded, it stays folded for the tab's session in that workspace. No brief is a normal
  day: with the workspace's brief off the screen is as before.
- `▸ NEXT`: the newest open suggestion (the SDK's `useSuggestions`) that BRIEFING on screen doesn't already list, in
  one line, its title as Auto's words, with START and HIDE as SAY chips that can be tapped too (HIDE asks why: Not now,
  Not useful, Wrong agent, or Just hide). On the desktop it sits between the credits banner and the voice deck, over the
  message box; on the phone under the top line, never over TYPE · HOLD TO TALK. Started, the line says "Started. Auto is on it." for 4 seconds; refused, it says why.
  It is never spoken.
- MISSIONS, under MISSION (which stays one Mission's steps): the workspace's Missions, the ones that need you first, each
  linked, with where it stands as a glyph and a word (◆ NEEDS YOU, ● WORKING, ✓ READY, ✓ DONE, ✕ FAILED), `▸` its next
  step, a 3 px rail in the readable accent while it works, and Try again on a failed one the server says can be run
  again or replanned.
- SYSTEMS, at the foot of the right column: what Auto depends on (the SDK's `useReadiness`), each item ✓ READY,
  ○ NOT CHECKED or ◆ NEEDS SETUP with its detail and its fix, and Check again.
- One live border: only what needs you glows, NEEDS YOU while anything does, or BRIEFING while it stands in its place,
  both from `useNeedsYou`, so something raised after the brief was made still lights BRIEFING. MISSION no longer glows
  while its Mission works.
- Every status is in the readable accent but failed (the error colour) and the quiet ones (the secondary text), never
  `--accent`. BRIEFING and the NEXT line enter once with a fade and a 4 px rise; under reduced motion nothing moves.
  Auto's words (the greeting, the brief's rows, the suggestion) carry `data-ai-generated`.

## 1.1.3

Runs on Theme SDK 1.3.0. The proactive surfaces arrive in 1.2.0.

## 1.1.2

Marketplace listing previews: `theme.json` lists seven, one chat screen per look (ARC, FORGE, GHOST, NOVA,
SIGNAL; ARC's is the listing's cover), plus ARC's voice session and its LOOK drawer, at 1440 by 900 from the kit's
showcase shots. Nothing HUD draws changes.

## 1.1.1

Polish for the product images:

- The LOOK drawer's note under the glow slider, once the look's glow is past what its background and accent keep
  readable, says so in plain words: "Held at 20 here so text stays easy to read." (it said "Painted at 20 here: any
  brighter and the text stops reading at AA"). The slider's value for a screen reader reads "30, held at 29".
- The core screen's transcript fades out over 24 px at its top edge, so a row or a card scrolled up under it fades
  instead of being cut in half where the column is short (a voice session at 1440 by 900); 24 px of padding keeps the
  first row clear of the fade at the top of the scroll. The host's voice caption and stop control sit under it, never
  in it.
- On the phone, while a voice session runs, the last exchange sits at the foot of its room, just over the waveform,
  instead of centred between the core and the dock, so the words heard read as said into it rather than adrift in a
  gap. At rest it is centred as before.

## 1.1.0

HUD talks, on the SDK's voice area (SDK 1.2.0: `engines.sdk` is `^1.2.0` and `uses` names `voice`), and types as before:

- The host's voice button (the SDK's `VoiceButton`: core draws the press, the microphone prompt, the "AI voice
  assistant" caption and the stop control; HUD places it and styles it through its data attributes and
  `--voice-button-*` properties). On the desktop it stands in the middle of the Command design's 72-bar waveform over
  the message box: hold to talk, Auto Live where it can start and quick-ask otherwise, Space as its key anywhere but a
  field you type in. The design's hint under it, HOLD SPACE TO TALK · OR TYPE · "AUTO, STOP" TO CANCEL, gives way to
  the host's caption and stop control while the session runs, in a strip that keeps its height, so the press never
  moves under a held pointer. On the phone it is the design's 84 px HOLD TO TALK circle between TYPE and STOP, with no
  key. Nothing locks it: it sits outside the message box's AI label fence.
- MIC LIVE in the top bar whenever the microphone is open (MIC MUTED on a muted Live call), its words in a status a
  screen reader hears; on the phone it takes the connection status's place while it shows.
- The waveform follows the voice's levels, the member's while the microphone is open and Auto's while he speaks, in an
  animation-frame loop, the newest level beside the button: 72 bars on the desktop, 44 over the phone's control row. It
  stands still while no session runs, under the reduced-motion setting and while the look's motion is off.
- What was heard and Auto's spoken reply show in the conversation, where the host puts them while the session runs:
  the transcript's newest YOU and AUTO rows on the desktop, the last exchange on the phone, Auto's with the
  AI-generated mark, until the saved turn takes their place. HUD draws no words of its own beside them, so they show
  once.
- While a voice session listens, thinks or speaks, the state chip and the phone's top line say so: "Listening",
  "Thinking", "Speaking", then the chat's state again. Listening is said only then, while the microphone is open; an
  approval card waiting is still "Waiting for you".
- The phone's STOP ends a voice session too, as it stops a reply.
- The phone's mission clock reads days and hours from a day on (`12d 04h`, not `288:27:26`); under a day it is as it
  was (`02:14`, `1:02:14`).

## 1.0.1

Fixes and the parts 1.0.0 left out, so HUD is a finished theme:

- Every box is measured with its border and padding, whatever the host's own reset, so the rail, the core and the
  panels keep their sizes; the core screen leaves 40 px under the message box's keys.
- Pause Auto on the core screen stands beside the state chip, over the ring's foot, instead of under Auto among the
  rings, and every Pause Auto control stands on the page's ground, so no ring shows through it.
- The host's first-run nudge heads the core screen's column, above the title, instead of landing on the message box.
- A new chat is finished: its one line is set as the message box's key hint (mono capitals), the transcript's list
  appears once something is said, and three starters put their words in the message box.
- Conversations: HUD's own page at `/x/conversations` (its route `conversations`, and a nav entry): every
  conversation in Today, This week and Earlier panels, a title search and New chat. The rail lists it after Chat.
- New chat beside the core screen's title, and RECENT in the rail: the latest conversations, the one on screen
  marked.
- The core screen's right column is full: TODAY (working now, completed today, needs you, in queue, as big numbers),
  NEEDS YOU (the Needs-you number and its first rows, each linked where it is answered) and NEXT UP (the week's next
  runs) over DELIVERABLES, in the places of the design's spend, latency and machine panels, which have no source.
- MISSION shows this conversation's Mission first, once the chat plans one, and the newest running Mission
  otherwise.
- A panel header's value is in capitals, as its label is (DELIVERABLES' ALL).
- Search in the top bar is named by the words it shows, with its shortcut in `aria-keyshortcuts`, so its name
  matches its label (axe's label-content-name-mismatch).
- The style sheet shows each value rounded to three decimal places, and wraps a value only after a comma, never
  inside a number.
- The LOOK drawer's looks wrap in a grid instead of a row cut at the drawer's edge, and its Grid and Glow sliders
  draw their own track (the look's track colour, visible in WebKit too) and a square accent thumb.
- Send with nothing to send is an outline in the line colour instead of a faded accent block.
- The rail's Auto dock steps aside while the host draws its own floating Auto widget, so Auto shows once.
- HUD draws a phone's width: `minWidth` is 360 (it was 1024), and below 1024 px, the width core's own shell takes for
  a desktop, HUD draws the Command design's phone instead of its desktop layout, which is unchanged from 1024 px up.
- The phone's frame: a top bar with MENU, the mark and AUTOMATOS //, and the backend's connection in words; no rail, so
  every page takes the window's whole width. MENU opens a modal menu with New chat, search, LOOK, the rail's pages,
  RECENT, Docs and Settings, and the host's header utilities; it keeps the focus inside, and Esc, Close or a tap
  beside it shuts it with the focus back on MENU.
- The phone's core screen at `/chat`: a line naming who is at work (the running Mission's agent and its time, or Auto
  and his state), the 290 px core with the state chip and Pause Auto beside it, the last exchange (your words in
  quotes, Auto's reply with its cards), TYPE, which opens the message box, and STOP, disabled while nothing runs. The
  row's middle is kept for the voice button, which arrives with the SDK's voice area; HUD draws no microphone.
- Conversations draws in a phone's browser too, instead of sending it to the chat below 1024 px, its heading sized
  to fit a 360 px window.

## 1.0.0

The first version of HUD (`automatos/hud`), from the Command design:

- The frame around every page: the AUTOMATOS // HUD top bar with the clock, the status, search, LOOK and the
  host's utilities; a side rail with every core page; the grid, glow and scan-line backdrop.
- Looks: the design's look schema and its five presets (ARC, the default, FORGE, GHOST, NOVA and SIGNAL), painted
  from `boot/prepaint.json` as HUD's variables and Studio's tokens, every look dark.
- Rajdhani and Chakra Petch as display faces, with their licences.
- Auto at the foot of the rail, on a ring in the look's colours, with the Pause Auto control.
- The core screen at `/chat`: Auto in the voice core, driven by the chat; the transcript with the host's cards; the
  message box; and the Agents, Mission and Deliverables panels. The rail's dock steps aside there.
- The LOOK drawer at `/looks`: the presets and saved looks, the eight knobs, save, reset, delete, a live preview,
  and export and import.
- The style sheet at `/looks/style`: the active look's knobs, HUD's colours, Studio's tokens, the live contrast, the
  type and the components.
- A `mobile` block that gives a phone HUD's ARC colours.
