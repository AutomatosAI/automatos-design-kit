# Changelog

Arcade's versions, newest first. A released version's files never change: a change to them is a new version.

## 1.3.0

The menu's sub-entries. Arcade now needs Automatos with theme SDK 1.8.0 (`engines.sdk` moves from `^1.6.0` to
`^1.8.0`): a menu item's `children` and `resolveActiveNavChildId`. Under a theme that asks for `^1.8.0` the host leaves
out the Agent Management and Knowledge Base pages' own tab rows, so the pause menu is where Org Chart, Skills and the
Knowledge Base sections are reached.

- An item with sub-entries (Agent Management: Roster, Org Chart, Skills; Knowledge Base: Documents, Database,
  CodeGraph, Knowledge Graph, Memory) is a group in the pause menu, on the desktop and in the handheld's menu. Its name
  links to its first sub-entry; a `+` / `-` toggle beside it ("Show Agent Management pages" / "Hide Agent Management
  pages") opens and closes the list under it and does nothing else, so in the handheld's menu it leaves the menu open.
- The sub-entries are a list, indented and a step smaller than a menu item, kept in the document with `hidden` while
  closed. The sub-entry on screen takes the ▶ cursor and `aria-current="page"`; the item that holds it carries an
  accent bar down its left edge, no cursor, and a hidden ", current section" after its name.
- A group is open by itself while its item is the page. The toggle's choice holds while you move between that item's
  own pages and is dropped when you leave for another item, so it opens by itself when you come back. The choice is
  never stored.
- The arrow keys stop on a group's name, its toggle and each visible sub-entry; a closed group's sub-entries are
  skipped. Names, toggles and sub-entries are 44 px high targets, the toggle 44 px wide. No colour or token is added.
- An item without sub-entries is drawn as before.

## 1.2.0

What a reply carries, under each of Auto's replies, as Studio draws it. Arcade now needs Automatos with theme SDK
1.6.0 (`engines.sdk` moves from `^1.5.0` to `^1.6.0`): the `cards` area's `ReplyExtras` and `replyWordsAreInExtras`.

- The host's cards in Auto's story entry, after the ticket and withdraw cards, in the host strip's type at a host
  card's width: the day's brief and the suggestions he posts into the conversation, the "Connect <App>" card when he
  asks you to connect an app, the calibration card when he checks what he has learned about you, the follow-up lines,
  and his reply chips. Arcade draws none of these itself, so the host draws them all. A card the host adds there later
  shows up with no new Arcade.
- On the conversation's newest message only, the reply chips and the calibration card's Something's off send through
  the message box's own send.
- When one of those cards holds the reply's words (the brief's card and the calibration card do), neither the story
  nor the dialogue box says them again: the dialogue box says it is your move.

## 1.1.0

Talk to one agent, and Studio's modes, in Arcade's own chat. Arcade now needs SDK 1.5.0 (`engines.sdk` moves from
`^1.2.0` to `^1.5.0`): the chat controller's `agentId`, `chooseAgent`, `planMode` and `setPlanMode`, and a roster
agent's `configuration`.

- Code, Plan and Mission under the message box, on the host strip between the box and its keys, drawn in Studio's
  tokens as the strip is: round outlined pills, 32 px on a desktop and 44 px targets on the handheld, in a group named
  Modes. Code is a link to the host's chat with the code canvas (`/chat?repo=.`) and Mission one to Missions
  (`/assignments?tab=missions`), each with a title saying where it goes. Plan is a toggle (`aria-pressed`) on the
  host's own Plan switch, the one Studio's Plan button and a `/chat?mode=plan` link set, filled with the primary
  colour while on; the next message goes with Plan.
- The agent picker, first in that row: a pill naming the agent the box talks to ("Talking to Auto" to a screen
  reader), opening a list of Auto and the active agents that can run. A choice makes the next message go to that
  agent, names the box "Message <agent>" and gives it the focus; one the host refuses changes nothing; Esc shuts the
  list. A session agent (its runtime the CLI) is a link to its session (`/chat?agent=<id>`), never a choice.
- `/chat`'s `keepCorePage` adds `agent`, as core keeps its own chat page for an agent link.

## 1.0.0

Arcade becomes one of Automatos's own themes, `automatos/arcade` (it was `pixelcade/arcade`), released from an
`arcade-v<version>` tag like Play and HUD, and Automatos Go draws it in a layout of its own.

- Auto's replies take the size of the line they sit in (21 px in the story, 25 px in the dialogue box, 17 px on the
  handheld). The host's Markdown set its own 12.5 px, which read too small in the design's type.
- A quest marker on a tile at the map's edge, or on a map narrower than a few markers, stops half a marker in from
  the side instead of hanging outside the map.
- A long Mission goal is cut to four lines in the quest window; the whole goal stays in its text and shows on hover.
- On the handheld (a phone's browser), the D-pad's words fit their 64 px targets (Inventory overflowed at 13 px), the
  story keeps room for a few lines under the dialogue box, whose typed reply now scrolls within 14% of the screen, and
  the message box's keyboard hint is not drawn below 600 px (the box still names it for a screen reader).
- The message box's fence follows core #1365: the host's `AiLabelFence` draws its children alone and disables
  nothing.

## 0.1.0

- The first version, built from the Arcade design handoff on the design kit's minimal template: the status bar and
  pause menu, the handheld below 1024 px, the chat (story, dialogue and party), the Inventory, the Quests map, Options,
  the Sprite gallery, the 404 and Auto in the host's empty state.
- Five palettes (Overworld, Dungeon, Neon Cabinet, Night City, Handheld) over five knobs, every colour pair at AA.
- Auto as an original twelve-state pixel sprite, with a pause control and nothing moving under reduced motion.
- A phone skin from the member's look, with both pixel faces and Auto's twelve stills.
