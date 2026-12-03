# Changelog

Candy's versions, newest first. A released version's files never change: a change to them is a new version.

## 1.3.0

The menu's sub-entries. Candy now needs Automatos with theme SDK 1.8.0 (`engines.sdk` moves from `^1.6.0` to `^1.8.0`):
a menu item's `children` and `resolveActiveNavChildId`. Under this range the host leaves the Agent Management and
Knowledge Base pages' own tab rows out, so the menu is the way to Org Chart, Skills and the Knowledge Base sections.

- Agent Management (inside More) and Knowledge Base are groups: the name links to the first sub-entry, a round toggle
  beside it (a + or a −, as More's) opens and closes the list and does nothing else, named "Show <name> pages" or
  "Hide <name> pages", with `aria-expanded` and `aria-controls`. The list stays in the document, `hidden` when closed.
- The sub-entries sit indented under the item in a quieter type. The page's own sub-entry is filled with the accent and
  carries `aria-current="page"`; the item that holds it wears accent text with no fill and a hidden ", current
  section", and carries no `aria-current`.
- A group opens by itself when it is the page. The person's toggle wins while they move between that item's pages, and
  is dropped when they come back to the item from another; it is kept only in the open menu, never stored. Inside
  More, the group opens with More, and closing More hides it.
- The arrow keys stop on a group's name, its toggle and the sub-entries of an open group, and skip anything inside a
  hidden fold (More included). The phone's menu sheet draws the same groups with 44 px targets; the toggle leaves the
  sheet open.

## 1.2.0

What a reply carries, under each of Auto's replies, as Studio draws it. Candy now needs Automatos with theme SDK 1.6.0
(`engines.sdk` moves from `^1.5.0` to `^1.6.0`): the `cards` area's `ReplyExtras` and `replyWordsAreInExtras`.

- The host's cards in Auto's reply, after the ticket and withdraw cards, at a host card's width: the day's brief and
  the suggestions he posts into the conversation, the "Connect <App>" card when he asks you to connect an app, the
  calibration card when he checks what he has learned about you, the follow-up lines, and his reply chips. Candy draws
  none of these itself, so the host draws them all. A card the host adds there later shows up with no new Candy.
- On the conversation's newest message only, the reply chips and the calibration card's Something's off send through
  the message box's own send.
- When one of those cards holds the reply's words (the brief's card and the calibration card do), the reply draws no
  bubble for them, so they show once.

## 1.1.0

Talk to one agent, and Studio's modes, in Candy's own chat. Candy now needs SDK 1.5.0 (`engines.sdk` moves from
`^1.2.0` to `^1.5.0`): the chat controller's `agentId`, `chooseAgent`, `planMode` and `setPlanMode`, and a roster
agent's `configuration`.

- Code, Plan and Mission under the message box, in the pill's width, as Candy's round pills on the chip colour, 36 px
  on a desktop and 44 px targets on the phone, in a group named Modes. Code is a link to the host's chat with the code
  canvas (`/chat?repo=.`) and Mission one to Missions (`/assignments?tab=missions`), each with a title saying where it
  goes. Plan is a toggle (`aria-pressed`) on the host's own Plan switch, the one Studio's Plan button and a
  `/chat?mode=plan` link set, filled with the accent while on; the next message goes with Plan.
- The agent picker, first in that row: a pill naming the agent the box talks to ("Talking to Auto" to a screen
  reader), opening a list of Auto and the active agents that can run. A choice makes the next message go to that
  agent, names the box "Message <agent>" and gives it the focus; one the host refuses changes nothing; Esc shuts the
  list. A session agent (its runtime the CLI) is a link to its session (`/chat?agent=<id>`), never a choice.
- `/chat`'s `keepCorePage` adds `agent`, as core keeps its own chat page for an agent link.

## 1.0.1

The look works on the hosted app as it does in the kit's harness.

- Your look changes the look again. Core's look runtime knows only the knobs the first-paint table paints, and
  Roundness was a number of px the table couldn't paint (the frame set it), so the host refused every look,
  the presets among them. Roundness is now a choice of the whole numbers 16 to 40, each painting its corners, and the
  editor still draws it as a slider.
- The cards' gradients, the band behind each page and Vivid's aura draw again. Core's first paint in the browser
  drops a value that calls a gradient, so the table now paints their colours, stops and places, and the stylesheet
  composes the gradients from them.
- The look data's tests hold every first-paint value to core's browser rules, and every knob to the table.

## 1.0.0

- The first version, one of Automatos's own themes from the start (`automatos/candy`), built from the Candy design
  handoff on the design kit's minimal template: the sidebar and band, the phone layout with its floating tab bar below
  1024 px, Today (`/x/today`), the chat, the Deliverables, Your team (`/x/agents`), Your look, the style sheet, the
  404 and the asleep screen.
- Three palettes (Blush, Lilac, Night bloom) over six knobs (palette, card colours, gradient, roundness, glow, motion),
  every colour pair at AA. Two card start colours are darkened from the handoff's to reach AA under white text.
- Auto drawn in code from the design's glossy concept, twelve states, floating and blinking, with Pause motion and
  nothing moving under reduced motion; his phone stills are rasterised from the same geometry.
- A phone skin from the member's look, with Outfit and Nunito and Auto's twelve stills, for Automatos Go versions
  without the Candy layout.
