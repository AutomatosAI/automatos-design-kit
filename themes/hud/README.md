# HUD

HUD is an installable Automatos theme (`automatos/hud`) that draws Automatos as a command deck: a 56 px top bar
with the AUTOMATOS // HUD mark, the clock and the host's own utilities; a side rail with every core page; square,
bracketed panels with mono labels; one accent; and a grid, a glow and scan lines behind everything. The same
Automatos and the same Auto as Studio and Play, in a different shell. Its design is the Command design among the
kit's design references (`references/`).

Like every theme built in this kit, HUD installs and runs the same way on the local edition and the hosted edition.

## What HUD draws

- The frame around every page (`frame@1`): the top bar, the side rail (every core page, HUD's Conversations after
  Chat, and RECENT, the latest conversations) and the backdrop. Every page HUD doesn't own is the host's, drawn
  inside the frame and recoloured by the look. In a phone's browser it is the phone's frame (below).
- The core screen at `/chat`, a page HUD owns: the conversation's title with New chat beside it, Auto in the voice
  core with the state in words under him and HIDE AUTO beside it (it folds the core away for more room, and SHOW AUTO
  brings it back), the transcript with his replies and the host's own
  cards (approvals, Deliverables, Missions, tickets; its top edge fades, so a row scrolled under it is never cut in
  half), the message box (Enter sends, Shift + Enter makes a new line,
  Esc stops) with the agent it talks to, CODE, PLAN and MISSION under it (from 1.5.0, SDK 1.5.0: a picker of the
  agents that can run, a link to the host's chat with the code canvas, the host's Plan switch and a link to Missions),
  and the panels beside it as the window allows: Agents and Mission (this conversation's Mission first,
  else the newest running one) on the left; Today, Needs you, Next up and Deliverables on the right. A new chat says
  how to start, with three starters that fill the message box. Over the message box, the host's voice button in the
  design's waveform (below, Voice). From 1.2.0, Proactive Auto (below). It loads in its own chunk. A `/chat` link with `repo`, `runtime`, `mode` or `agent` keeps the
  host's own chat page. In a phone's browser it is the phone's core screen (below).
- Conversations at `/x/conversations`, HUD's own route (`routes`, with a nav entry): every conversation in Today,
  This week and Earlier panels, a search on the title and New chat. It loads in its own chunk; where HUD doesn't
  draw (below 360 px, its minWidth) it sends the browser to the chat.
- The LOOK drawer at `/looks` (`lookEditor@1`): the five presets and your saved looks, the eight knobs, Save as new
  look, Reset and Delete, a live preview, and Share, to export a look as a file or import one.
- The style sheet at `/looks/style` (`styleSheet@1`): what the active look paints, its knobs with the variable each
  drives, HUD's colours and Studio's tokens with their values, the live contrast, the type and the components.

## Proactive Auto

From 1.2.0, on the SDK's proactive area (SDK 1.3.0), HUD draws what Auto noticed for you. Every word in it is the
server's; HUD only places it, and never speaks it.

- **BRIEFING**, the day's brief once the host has it: the greeting, the host's Listen (core reads the brief in Auto's
  voice, with its AI caption and Stop) with `▸ SPEAKING` beside it while Auto reads, and the brief's sections, every row
  numbered across them as Listen numbers them, with its why, its state and its action ("Open →", "Start →"). It takes
  the right column at three columns, the column Today is in at two, and the transcript's slot at one column and on the
  phone (never while a card waits for you), and folds back into Today and Needs you after 60 seconds or any press
  outside it. With the workspace's brief off the screen is as before.
- **`▸ NEXT`**, the newest open suggestion in one line with START and HIDE as SAY chips that can be tapped too, between
  the credits banner and the voice deck on the desktop, under the top line on the phone.
- **Missions**, under Mission: the Missions, the ones that need you first, each with its state, `▸` its next step, a
  rail while it works and Try again on a failed one. **Systems**, at the foot of the right column: what Auto depends
  on, each item's state and fix, and Check again.
- Only what needs you glows: Needs you, or Briefing in its place.

From 1.3.0, on SDK 1.4.0's message parts, the row Auto is reading and the brief's thumbs:

- **SAY chips** under Auto's last message, the answers he offers when he asks you to choose: a tap sends the words as
  your message, and a newer message takes them away. Never spoken.
- **The brief and his suggestions in the conversation**: the brief he posts, drawn as a panel in his row with his Read
  once; a suggestion he posts, a card with START and HIDE while it is open. `▸ NEXT` skips any suggestion the screen
  already shows.
- **BRIEFING in time with speech**: while Auto reads the brief, each row is drawn as he reaches it, `▸` on the one he
  reads (under reduced motion every row at once, only the marker moving); and its thumbs, USEFUL and NOT USEFUL, once
  per brief.

From 1.7.0, on SDK 1.8.0 (`engines.sdk` `^1.8.0`), the menu's sub-entries: the rail and the phone's menu draw an item's
`children` (Agent Management's Roster, Org Chart and Skills; the Knowledge Base's sections) as a group. The name links to
the first sub-entry, a toggle beside it opens and closes the list, the sub-entry that is the page takes the rail's marker
(`aria-current`, the accent, the 2 px bar) and the item that holds it takes the accent text alone, with ", current
section" for a screen reader (`src/frame/rail-group.tsx`, `src/frame/sub-entries.ts`). The host leaves those pages' own
tab rows out under `^1.8.0`, so this is how they are reached.

From 1.6.0, on SDK 1.6.0, the host's own cards for what a reply carries:

- **Under each reply**, in AUTO's row after the host's ticket and withdraw cards and before the receipts and the SAY
  chips (`src/chat/thread/reply-extras.tsx`, the `cards` area's `ReplyExtras`): a "Connect <App>" card when Auto asks
  to connect an app, the calibration card, the follow-up lines, and any card the host adds there later. HUD draws the
  brief, the suggestions and the reply chips itself, so it skips those kinds (`HUD_REPLY_SKIP`). On the conversation's
  newest message only, they send through the message box's own send. When one of them holds the reply's words
  (`replyWordsAreInExtras`), the row leaves its words out.

## Voice

HUD talks to Auto through the host's voice (the SDK's voice area, SDK 1.2.0), and never opens the microphone itself:
the host's voice button does, on a press. Typing stays: voice is beside the message box, never instead of it.

- **The voice button** is the SDK's `VoiceButton`: core draws the press, the microphone prompt, the "AI voice
  assistant" caption (a tiny caption, never a pill) and the stop control, with Live's mute and device, a failure's Try
  again, and the spoken AI notice once a session; HUD places it and styles it through its data attributes and
  `--voice-button-*` properties, and never hides or covers the caption or the stop control. Hold to talk, in Auto Live
  where it can start and quick-ask otherwise. On the desktop (`src/voice/voice-deck.tsx`) it stands in the middle of
  the Command design's waveform over the message box, with Space as its key anywhere but a field you type in, and the
  design's hint under it (HOLD SPACE TO TALK · OR TYPE · "AUTO, STOP" TO CANCEL), which gives way to the host's
  caption and stop control while the session runs. On the phone (`src/chat/phone/voice-slot.tsx`) it is the design's
  84 px HOLD TO TALK circle between TYPE and STOP, with no key. Nothing locks it, the message box's AI label fence
  included.
- **MIC LIVE** (`src/voice/mic-live.tsx`) shows in the top bar whenever the microphone is open, MIC MUTED on a muted
  call, its words in a status a screen reader hears; on the phone it takes the connection status's place.
- **The waveform** (`src/voice/waveform.tsx`, `src/voice/wave.ts`): the design's 72 bars on the desktop, half on each
  side of the button, and 44 over the phone's control row. An animation-frame loop reads the voice's levels
  (`readVoiceLevels`: the member's while the microphone is open, Auto's while he speaks), the newest beside the button;
  it runs only while a session runs and motion is allowed, so the bars stand still under the reduced-motion setting and
  while the look's motion is off.
- **What was said aloud** is the conversation's: while a session runs on it, the host puts what was heard and what
  Auto is saying at the end of its messages (`voice-live-user` and `voice-live-assistant`), so the transcript shows them
  as its newest YOU and AUTO rows, Auto's with the AI-generated mark, and on the phone they are the last exchange,
  sitting at the foot of its room over the waveform while the session runs, until the saved turn takes their place. HUD draws no words of its own beside them, so they show once.
- **Auto's state while you talk** (`src/voice/session.ts`): while the session listens, thinks or speaks, the state chip
  under the core and the phone's top line say so ("Listening", "Thinking", "Speaking"), the one time HUD says
  Listening, since the microphone is open; then the chat's state again.

## Looks

One look applies to every page. A look picks an accent (ARC, FORGE, GHOST, NOVA, SIGNAL or GOLD), a background
(VOID, CARBON, NAVY or EMBER), a display face (RAJDHANI, CHAKRA or MONO), a grid (0 to 30) and a glow (0 to 40),
and turns the scan lines, Auto and motion on or off. The format is `looks/schema.json`, look schema v1
(`automatos-interface-look/v1`, interface `command`), the one the phone's HUD layout reads as well, and the five
presets in `looks/presets/` are the design's: ARC (the default), FORGE, GHOST, NOVA and SIGNAL. Both are the design's
files, byte for byte.

The host keeps the looks and paints the active one before HUD's code runs, from `boot/prepaint.json`: HUD's own
`--hud-*` variables and Studio's colour tokens, so the host's pages inside HUD's frame take the look's colours too.
The table is built from HUD's catalogue (`src/lib/looks/`), whose values are the design's (`looks.json`), and the
tests hold the committed file to it. Every look is dark. The text colours are fixed so they read at WCAG AA on every
background; the accent and the error colour have readable text forms; the glow stops where the text on it, or in a
panel over it, would drop under AA, and past that point the LOOK drawer's glow slider says so in plain words ("Held at
20 here so text stays easy to read.").

## Fonts

Rajdhani 700 and Chakra Petch 600, the latin subsets of their Fontsource packages, under the SIL Open Font License
1.1, ship in `assets/fonts/` with their licences (`assets/fonts/README.md` names each file's package and sha256).
Geist and Geist Mono are the host's.

## Auto

Auto, the Automatos mascot, through `@automatos/mascot`: his 12 states, his clips (`.webm`, and `.mp4` for Safari
and iOS) and stills in `assets/mascot/`, on a ring the page draws in the look's colours. He shows while the look's
Auto is on: at the foot of the rail, his state the backend's. He moves only where he can be paused (the Pause Auto
control) or hidden, and stands still under the reduced-motion setting and while the look's motion is off. On the core
screen he is in the voice core, his state the chat's, with HIDE AUTO beside the state chip (folded, the core's rings
stop and he is a hidden still), and the rail's dock
steps aside, so he shows once; it steps aside too while the host draws its own floating Auto. In a phone's browser
there is no rail, so he shows on the core screen alone. His files are
(c) Automatos AI, not covered by the code licence (`NOTICE`).

## In a phone's browser

HUD draws from 360 px up (`minWidth`). Below 1024 px, the width core's own shell takes for a desktop, it draws the
Command design's phone (390 by 844) instead of its desktop layout. The width is asked as core asks it
(`src/lib/phone-layout.ts`), so HUD and the host agree on each side of it; from 1024 px up nothing changes.

- **The frame.** The phone's top bar: MENU, the mark and AUTOMATOS //, and the backend's connection as a glyph and a
  word, which MIC LIVE takes the place of while the microphone is open. There is no rail, so every page takes the window's whole width. MENU opens the menu, a modal panel from the
  left edge: New chat, search and LOOK; the rail's pages with Conversations after Chat, RECENT, Docs and Settings;
  and the host's header utilities. It takes the focus, keeps Tab inside it, and Esc, Close or a tap beside it shuts
  it, handing the focus back to MENU; everything behind it is inert while it is open, and following a link shuts it.
- **The core screen.** A line naming who is at work (the running Mission's agent with the time since it started, or
  Auto and his state in a word, or the voice session's while it runs), the 290 px core with Auto, the state chip and
  HIDE AUTO beside it, the last exchange (your words in quotes, then Auto's reply with all it carries on the desktop:
  his tool lines, the host's cards, the receipts, the snag box; while a voice session runs, the exchange being spoken),
  the waveform and the control row: TYPE, the host's voice button as HOLD TO TALK, and STOP. TYPE opens the message box, the desktop's,
  over the waveform, and puts the focus in it; shut again, it keeps its words. STOP stops a reply, ends a voice
  session, and is disabled while nothing runs.

## In the phone app

The phone has its own HUD layout. `theme.json`'s `mobile` block gives a phone that draws a theme from data alone
HUD's ARC colours (Studio's tokens, the same in its light and dark schemes, since HUD is never light), and no
mascot.

## Building

In the kit, from this folder: `npm run build` (the kit's Vite preset), `npm run lint`, `npm run typecheck`,
`npm test` (vitest on the kit's harness) and `npm run pack` (`automatos-theme check design`, then
`automatos-theme pack` into `out/`). `automatos-theme check` checks the built package as the server would,
`automatos-theme shots` photographs every slot and page in the kit's browser harness under each preset (kit CI's
harness job runs it on HUD), and `automatos-theme dev` serves HUD in that harness on 127.0.0.1.
