# The theme SDK

`@automatos/theme-sdk` is the one module a theme imports from the host. The host serves it through its import map
at run time, so a theme never bundles it; the kit vendors its type declarations in
[`packages/theme-sdk`](../packages/theme-sdk/README.md) (version 1.8.0). Everything a theme reads of the app, and
everything it asks the app to do, goes through these names: no `fetch`, no `@/…` import, no `next/*`, no browser
storage of its own ([pitfalls.md](pitfalls.md)).

The names below are the SDK's runtime surface by area, as core lists it in its `sdk-surface.json` (vendored in
[`packages/theme-cli/src/core/data/`](../packages/theme-cli/src/core/data/sdk-surface.json)); `tests/guides.test.ts`
holds this page to that file. Each area's types and comments are in `packages/theme-sdk/areas/<area>.d.ts`. Name the
areas the code imports in `theme.json` `uses`: `automatos-theme check` warns when the two disagree, and an import of
a name the SDK doesn't export is an error, because the theme could never load.

Hooks hand back small, frozen copies of the host's state. Outside the host's providers (and on the server) they
answer "unknown" (null, `ready: false`, `available: false`) rather than throw. In tests, `@automatos/theme-harness`
gives a fake of every name ([its README](../packages/theme-harness/README.md)).

## `theme`

| Name | What it is |
|---|---|
| `defineTheme` | Checks and freezes the theme's definition, `{ register(host), unregister? }`; the entry's default export. `register` gets `registerSlot`, `registerPage` and `registerRoute` ([contract.md](contract.md)). |
| `SDK_VERSION` | The version of the SDK the host serves. |
| `DISPLAY_STATE_LABELS` | SDK 1.3.0: each row state's (`display_state`: `needs_you`, `working`, `ready`, `done`, `failed`) glyph, word, HUD word and colour role, as every host surface draws it: ◆ Needs you, ● Working, ✓ Ready to look at, ✓ Done, ✕ Couldn't finish. A role names the Studio token that paints it on a light ground and a dark one; a status never goes through `--accent`. |

## `context`

| Name | What it is |
|---|---|
| `useWorkspace` | The workspace the page is in: id, name, slug, plan, and whether Socials is offered there; null while it loads. |
| `useRole` | The caller's workspace and platform roles, `isAdmin`, and `canEdit` (false for a viewer). |
| `useEdition` | `local` (one operator, no sign-in) or `saas`. |
| `useTrial` | The workspace's trial ledger, or null. |
| `useHealth` | Whether the backend answers, and `check()` to ask again; `{ poll: true }` makes the caller the page's one poller. |
| `useOnline` | Whether the browser is online. |
| `useMediaPreferences` | `reducedMotion` (always true on the server, so a first paint never animates). |
| `useTone` | The tone the page is painted in, or null before the host knows. |
| `useThemeLayout` | `theme` at or above `minWidth`, `fallback` below it, `pending` on the server and while hydrating (render nothing of the theme then). |

## `navigation`

| Name | What it is |
|---|---|
| `HostLink` | A link: the host's client-side link for a path in the app, a new tab for `https`, a TypeError for anything else. |
| `useHostRouter` | `push`, `replace`, `back`, `refresh`, `prefetch`, for paths inside the app only. |
| `useHostPathname` | The current path, without the query string. |
| `useHostSearchParams` | The query string, read only. |
| `useCoreNav` | The host's menu for this caller (after the edition, role and plan filters): `primary` and `footer` items. SDK 1.8.0: an item may carry `children`, its sub-entries in order (`id`, `label`, `href`; never an empty list, and absent when it has none): Command Centre's Summary, Board, Calendar, Activity, Watchlist, Questions and Governance, Agent Management's Roster, Org Chart and Skills, and Knowledge Base's Documents, Database, CodeGraph, Knowledge Graph and Memory. |
| `resolveActiveNavId` | The id of the menu item a path belongs to, or null. |
| `resolveActiveNavChildId` | SDK 1.8.0: the id of the sub-entry a path belongs to, within the item `resolveActiveNavId` names (the child whose address is the longest match), or null: that item has no `children`, none matches, or no menu is known yet. A sub-entry carries no `match` of its own: ask this. |
| `chatHref`, `missionHref`, `ticketHref`, `questionHref` | The path to one chat, Mission, board ticket, or question. |
| `CHAT_HREF`, `DELIVERABLES_HREF`, `DELIVERABLE_EXPLORER_HREF`, `BOARD_HREF`, `QUESTIONS_HREF`, `LOOKS_HREF`, `LOOK_STYLE_HREF` | The paths of the chat, the Deliverables page and its file explorer, the Command Center's board and questions tabs, the look editor and the style sheet. |
| `DELIVERABLE_PARAM` | The query parameter that opens one Deliverable on the Deliverables page. |

### Sub-entries (SDK 1.8.0)

The host cannot see what a frame draws, so it goes by `engines.sdk`. Under a theme whose range starts at 1.8.0 or later
(`^1.8.0`), the Command Centre, Agent Management and Knowledge Base pages leave out their own tab rows; under a lower
range they keep them. So a theme that asks for `^1.8.0` must draw each item's `children` in its menu, on every layout it
has (its desktop frame and its phone menu): the menu is then the only way to reach the Command Centre's sections, Org
Chart, Skills and the Knowledge Base
sections. Draw them in the theme's own menu look; core's sidebar is the reference.

- An item without `children` is drawn as before.
- An item with `children` is a group. Its name is a link to its **first child's** `href` (not the item's own), and
  following it opens the group. Beside the name, a separate toggle opens and closes the group and does nothing else: a
  `<button type="button">` with `aria-expanded`, `aria-controls` naming the list it controls, and the name of what a
  press does (`Show <label> pages` when closed, `Hide <label> pages` when open). It never navigates and never closes
  a phone menu.
- The children are a list (`ul > li > a`, one link per child), indented under the item, in the theme's link style a
  step quieter than a top-level item. A closed group keeps the list in the document with `hidden`, so `aria-controls`
  always resolves. Derive the ids from the item's id, so none is repeated.
- Which is the page: ask `resolveActiveNavId(pathname)` for the item and `resolveActiveNavChildId(pathname)` for the
  child. The active child carries `aria-current="page"` and the theme's active marker. The item that holds it is marked
  more quietly (no fill: an accent text colour or an accent bar) and, for a screen reader, with a visually hidden
  ", current section" after its name; it does not carry `aria-current`. An active item with children whose child is
  null is drawn as the page, as an item without children is.
- Open or closed: a group is open by itself while it is the active item. The person's toggle wins while they move
  between that item's own pages; when the active item changes, the item now active drops the person's choice and opens
  by itself again. Opening one group never closes another. The choice is view state in the menu component, never
  stored (no browser storage, no `storage` area).
- Keyboard: tab order is the document's, name, toggle, then the children when open. A menu with arrow keys stops on the
  group's name, its toggle and each visible child, never a child of a closed group.
- On a phone, the same group with the same rules: each name, toggle and child at least 44 CSS pixels high and the
  toggle at least 44 wide. Following a link closes the menu; pressing the toggle leaves it open.

```ts
const itemId = resolveActiveNavId(pathname)
const childId = resolveActiveNavChildId(pathname)
```

## `notices`

| Name | What it is |
|---|---|
| `notify` | Shows a text-only notice in the host's toaster (`message`, `success`, `info`, `warning`, `error`); returns its id. |
| `dismissNotice` | Dismisses one notice by id, or all of them. |

## `events`

| Name | What it is |
|---|---|
| `HOST_EVENT_NAMES` | The host events a theme may follow: `board-changed`, `chat-changed`. |
| `onHostEvent` | Calls a handler on every such event until the returned function is called. The detail is `unknown`: check it first. |
| `useHostEvent` | `onHostEvent` for a component's lifetime. |
| `openGlobalSearch` | Opens the host's global search. |

## `chat`

| Name | What it is |
|---|---|
| `useChatController` | The host's chat controller. Called with no argument in the chat page it gives the conversation on screen; called with that conversation in a child keyed by its `key` it gives the messages, the status, Send, Stop and Try again, the approvals and the turn's events. |
| `useConversationList` | The caller's conversations, newest first. |
| `useRecentChats` | The latest conversations for a sidebar, and the one on screen. |
| `useStartChat` | New chat: a fresh draft, then the chat page. |
| `receiptLine` | One receipt in the host's plain words, the same in every theme. |
| `receiptLink` | A done receipt's page, when it is a path in the app; else null. |
| `movedSomethingOnTheBoard` | Whether a done write touched a card on the board. |
| `liveReceiptsOf` | The turn's receipts off one of the stream parts `onData` hands over, as the reply will carry them. |

**A message's parts (SDK 1.4.0).** Each message `useChatController` gives carries `knownParts`
(`engines.sdk` `^1.4.0`): its parts of the types a theme can read, in its order, each checked and frozen, as the union
`HostMessagePart`. A `text` part is its words; `brief@1` the day's brief (a Brief@1, as `useBrief` gives one), posted
beside its prose; `suggestion@1` a suggestion's id, the row `useSuggestions` lists and Start and Hide take; and
`reply_chips@1` the two or three short answers the host would draw (`replies`, each at most 24 characters). A part of
any other type, or one that isn't what its type says, is left out; brief, suggestion and chip parts count on Auto's
messages only. Find the day's brief in a conversation by its `brief@1` part, never by matching its prose:

```ts
const brief = message.knownParts.find((part): part is HostBriefPart => part.type === 'brief@1')?.brief ?? null
```

A chip has no route of its own: a tap is the person's own message, so send the chip's text with the controller's
`send` (or place `ReplyChips` with that `send` as its `onReply`), and mark the chips' words `data-ai-generated`, as
they are Auto's. A reply being written has its chips from its stream, before any part is saved, and a reloaded one
from its saved part (the harness's scripted turns carry their words alone: give a stored message the part to test
chips). In the harness the transcript's reply carries a `suggestion@1` and a `reply_chips@1` part,
and the Auto thread (`AUTO_THREAD`) a `brief@1` part too ([theme-harness](../packages/theme-harness/README.md);
[below](#in-a-themes-tests)).

**Who answers, and Plan (SDK 1.5.0).** The controller of one conversation (`engines.sdk` `^1.5.0`) carries who
answers the next message and Plan, as Studio's chat has them, with no new name. `agentId` is the agent the next message
goes to, null for Auto, as every conversation starts. `chooseAgent(id)` picks an agent of the roster (`useAgents`,
`pages/agents`) for this conversation, or Auto with null, and returns true; it returns false, changing nothing, for a
session agent (a roster agent whose `configuration.runtime` is `'cli'`), for an id the roster doesn't have and while
the roster loads, and throws for anything but a whole number or null. A session agent is never a chat partner: link to
it with `HostLink href="/chat?agent=<id>"`, which opens the host's own chat with that agent's session (`agent` keeps
the host's chat page under a theme that owns `/chat`, as `repo`, `runtime` and `mode` do). `planMode` and
`setPlanMode(on)` are the host's one Plan switch (research and a plan, nothing run), the same one Studio's Plan button
and a `/chat?mode=plan` link set; turning it on turns Mission mode off, and anything but true or false throws. The next
message goes with both, and the host's AI label names the agent while it answers.

**Several authors (SDK 1.7.0).** For conversations of several people and agents, with no new name and every field
optional: a message may carry `author` (`HostChatAuthor`: `type` `user` or `agent`, `id`, `name`), and a conversation
`kind` (`HostConversationKind`: `user`, `auto` or `room`) and `members` (`HostChatMember`: `type`, `id`, `name`,
`roomRole`). The chat area reads the person's own chats, never a room, so the host sets none of them today: a message
with no `author` is the person's own or Auto's reply, as before. Read each only where it is set (`engines.sdk`
`^1.7.0`). Rooms themselves are the host's page (`/rooms`, [contract.md](contract.md#host-owned-routes)).

## `deliverables`

| Name | What it is |
|---|---|
| `useDeliverables` | The workspace's Deliverables, a page at a time. |
| `useDeliverable` | One Deliverable, with its text and file path when asked. |
| `useFileDownload` | Downloads a file with the caller's token; a failure shows a notice. |
| `useAuthenticatedBlobUrl` | A file the backend serves only with the caller's token, as a `blob:` URL. |
| `deliverableFileUrl`, `deliverableDownloadUrl`, `fileDownloadUrl` | The API path of a Deliverable's file, what Download fetches for it, and the raw route for a content route. |
| `deliverableFilename` | The file's name, else the last part of its path. |
| `deliverableLabel` | A kind's name ("Reports"). |
| `visibleDeliverableTabs` | The tabs this workspace shows (Socials only while it is offered). |
| `DELIVERABLE_FEED_FILTERS` | The feed's default filters: every Deliverable but a heartbeat's. |
| `DELIVERABLE_TAB_LABELS` | Each tab's name, as the host's tab strip shows it. |

## `cards`

The host's own components, which a theme places and never redraws. Their buttons make the host's calls. There is no
message box among them: a theme's chat draws its own field and Send and Stop buttons inside `AiLabelFence`, and sends
with `useChatController`'s `send` ([contract.md](contract.md#the-hosts-parts)).

| Name | What it is |
|---|---|
| `ToolApproval`, `MissionApproval` | The approval cards: protected surfaces that no theme CSS can hide ([contract.md](contract.md), "CSS"). |
| `TaskCard` | The live card for a board ticket. |
| `WithdrawOfferCard` | The offer to withdraw a request the owner said no to. |
| `MissionSuggestionCard`, `MissionCreatedCard` | The offer to turn the conversation into a Mission, and the Mission the chat created. |
| `FilePreview` | The host's preview of a file. |
| `MarkdownView` | The host's sanitising Markdown renderer: a theme never renders untrusted Markdown itself. |
| `MadeBy` | Who made a Deliverable. |
| `TrialExhaustedBanner` | The banner shown when the workspace's credits are used up. |
| `FirstRunNudge` | The local edition's first-run nudge. |
| `HeaderUtilities` | Help, notifications, the theme menu and the account. Every frame renders it. |
| `AiLabelFence` | The host's fence around a theme's chat composer. Wrap the composer only, never the conversation, and keep the voice button outside it. The host keeps the AI label itself ([contract.md](contract.md#the-ai-label)). |
| `CorePage` | The core page for this route inside the theme's page, or its children where there is none. |
| `BriefCard` | SDK 1.3.0: the day's brief from `useBrief`: the date, the greeting, Auto's Read, the five sections with their labels and counts, the row actions as text (`onAction`, `onOpen`, `onShowMore`), Listen (`listen`, on by default) and the thumbs (`thumbs`, on by default; SDK 1.4.0: they show the person's remembered rating, and `thumbs={false}` draws none beside a theme's own `useRateBrief`). |
| `SuggestionCard` | SDK 1.3.0: one suggestion from `useSuggestions`, with Start and Hide and what Start does, as a card or (`variant: 'pinned'`) one line above a composer; `onStarted` gets what Start made. |
| `StatusLabel` | SDK 1.3.0: a row's `display_state` as its glyph and word, `▸` its `next_step`, and Try again when the row has a `retry` and the theme passes `onRetry`; nothing for an unknown state. |
| `ReadinessList` | SDK 1.3.0: what Auto depends on, from `useReadiness`: each item's state and in-app fix, and Check again. |
| `CalibrationCard` | SDK 1.3.0: what Auto knows so far, from its props, with Reject, Sounds right (`onAnswer`) and Something's off. |
| `ReplyChips` | SDK 1.3.0: Auto's short answers (`chips`) under his message, drawn only while `latest` (his last message in the thread): two or three, each at most 24 characters, and nothing for fewer than two. A tap hands the chip's text to `onReply` once, and a rejected promise gives the chips back. With SDK 1.4.0, `chips` is a `reply_chips@1` part's `replies`. |
| `ReplyExtras` | SDK 1.6.0: the host's own cards under one of Auto's replies, for what that reply carries, in Studio's order: the day's brief and the suggestions, the "Connect <App>" cards, the calibration card, the follow-up lines, then the reply chips. `message` is a message from the controller's `messages` (anything else, and a person's message, draws nothing); `skip` names the kinds the theme draws itself (`brief`, `suggestion`, `connect_app`, `calibration`, `follow_up`, `reply_chips`); `onReply` sends a chip's text, and without it there are no chips and the calibration card's Something's off is disabled; `className` goes on the wrapper of each group it draws. It renders nothing when the reply carries nothing. |
| `replyWordsAreInExtras` | SDK 1.6.0: true when a card `ReplyExtras` draws for this message holds the reply's own words (the day's brief, or the calibration card), less the kinds in `skip`; false for a message the chat area did not hand out. |

**Under each reply (SDK 1.6.0).** A theme that draws its own chat page (`engines.sdk` `^1.6.0`) places `ReplyExtras`
once under each of Auto's replies, after its other cards there, so every card core draws under a reply shows in the
theme, a card core adds later included, with no new release of the theme. The first such card is the key card: one
for each model provider the reply asked the person to add a key for, after the "Connect <App>" cards. No kind names it
yet, so `skip` cannot leave it out. When placing `ReplyExtras`:

- `skip` what the theme draws itself (a theme that places `BriefCard`, `SuggestionCard`, `CalibrationCard` or its own
  chips under a reply skips those kinds), as one constant, so the list is the same on every render;
- give `onReply` on the conversation's newest message only, sending with the controller's `send` as the composer does;
  a false answer (a turn still running) gives the chips back;
- ask `replyWordsAreInExtras(message, skip)` with the same `skip` before drawing `message.text`, and leave the words
  out when it is true: the card already holds them;
- give the groups the theme's spacing through `className`, and never wrap `ReplyExtras` in an element of its own
  with padding, a border or a gap: it often draws nothing, and the wrapper would stay as an empty box. The class lands
  on each group's wrapper, the reply chips' row included, so a class that lays its children out in a column stacks
  the chips when the host draws them.

```tsx
const SKIP: readonly ReplyExtraKind[] = ['brief', 'suggestion', 'reply_chips']

const words = replyWordsAreInExtras(message, SKIP) ? '' : message.text
// ... the reply's words and the theme's own cards, then:
<ReplyExtras message={message} skip={SKIP} onReply={newest ? chat.send : undefined} className={styles.cards} />
```

An approval card's payload may carry `approval_view` (SDK 1.3.0): the host's card then shows who asked, the exact action,
its target, its preview and the rule that asked before its buttons, and answers keys 1 (refuse) and 3 (allow once) while
it has focus. A theme places the card as before and never redraws it.

## `looks`

| Name | What it is |
|---|---|
| `useLook` | The active look, the saved looks and their actions ([looks.md](looks.md)). |
| `saveLook` | Saves a look, or replaces the saved look with its id; a preset can't be saved over. |
| `listLooks` | The saved looks now, for an event handler. |
| `exportLook` | A look as a `.look.json` file to offer for download, or null. |
| `importLook` | Pasted text as a look ready to save, or why it is refused. |
| `useLookScope` | Whose looks these are (the signed-in user in this workspace), as one opaque string, or null until known. |

## `assets`

| Name | What it is |
|---|---|
| `assetUrl` | The URL of a file in the active theme's package (`assets/mascot/wave.mp4`), or null when the path is refused, no installed theme is the style, the host doesn't know the package yet, or on the server. |

## `storage`

Small per-user state a theme keeps through the host, never in the browser's storage directly. A key
(`^[a-z][a-z0-9-]{0,47}$`) holds a JSON value, kept for the active installed theme and the signed-in user
(`within: 'account'`, the default) or the user in this workspace (`'workspace'`), in this browser (`lifetime:
'browser'`, the default) or for the tab's session (`'session'`). Every theme runs on the host's origin, so this state
is scoped per theme and per account, not isolated: never keep a secret in it.

| Name | What it is |
|---|---|
| `useThemeState` | A key's state for a component, re-rendering when it changes: `ready`, `value`, `persisted`, `set`, `remove`. |
| `readThemeState` | A key's value now, for code outside a render. |
| `writeThemeState` | Keeps a value under a key, once it is JSON within the limits. |
| `removeThemeState` | Forgets a key. |
| `subscribeThemeState` | Calls a listener when a key's state may have changed. |
| `THEME_STATE_LIMITS` | The caps: 32 keys and 65,536 characters per theme blob, 32,768 per value, 8 levels deep, 8 blobs per lifetime. |

Outside a running installed theme a read answers `ready: false` and a write refuses with `not-ready`; on the server it
refuses with `unavailable`; with the browser's storage blocked a write answers `persisted: false` and the state lasts
for the page. Nothing throws: every refusal is `{ ok: false, reason, message }`.

## `voice`

Talking to Auto by voice, through the host (SDK 1.2.0: `engines.sdk` `^1.2.0`, and `voice` in `uses`; `BriefVoice` is
SDK 1.3.0's). The host runs
the tab's one voice session: Auto Live (a call, on the plans that have it) or web quick-ask (hold to talk, on every
plan and edition). A theme never captures audio itself: code that names `getUserMedia`, `SpeechRecognition`,
`webkitSpeechRecognition` or `speechSynthesis` is refused by the Marketplace review and by the kit's lint
(`JS_GET_USER_MEDIA`, `JS_SPEECH_RECOGNITION`, `JS_SPEECH_SYNTHESIS`).

| Name | What it is |
|---|---|
| `VoiceButton` | The host's voice button: the press (`press`: `hold`, the default, or `toggle`), the engine (`mode`: `auto`, `quick` or `live`), the `conversation` it talks into, the `hotkey`, the `size` (`sm`, `md`, `lg`) and the `label`. While the session is the button's, the host draws the "AI voice assistant" caption and the stop control in a protected surface (`voice-control`) that no theme CSS can hide. Style it through `data-voice-state`, `data-voice-mode`, `data-voice-press`, `data-voice-size` and `data-voice-mic` on its root and the `--voice-button-*` custom properties. |
| `useVoice` | The session as a frozen snapshot: what is `available` (quick, live and the reason), the `mode`, the `phase` (`idle`, `connecting`, `listening`, `thinking`, `speaking`, `ended`, `error`), `micOpen`, `muted`, `heard`, `reply`, `durationSec`, `error`, `chatId`, and `stop()`. |
| `readVoiceLevels` | The member's and Auto's levels now, 0 to 1 (`user`, `agent`), for code inside an animation frame (a waveform, a mascot); zeros while no session runs. Never read it in a render. |
| `BriefVoice` | SDK 1.3.0: Listen, the host's control that reads the day's brief the host holds in Auto's voice, with the AI voice caption and Stop while it reads, in a protected surface (`brief-voice`). It takes no text: a theme never speaks. It is disabled until the host holds a brief and while a voice session runs; its root (`[data-brief-voice="root"]`) carries `data-voice-speaking="true"` while Auto reads, which a theme's speaking line follows. SDK 1.4.0: the row Auto is reading. While Auto reads one of the brief's rows, the root also carries `data-voice-row="<index>"`, and its one prop, `onSpeakingRow(row)`, hears the index, then `null` between rows, during the greeting and once the reading ends or stops. The index is the row's place in the brief's rows, section by section in the sections' order (`needs_you`, `suggestions`, `today`, `since`, `unchecked`): the number Auto says, less one. A value that isn't a function throws; a handler that throws is logged, and Auto reads on. |

Outside the host's voice (a page with none) `useVoice` answers the idle snapshot with nothing available and the
reason, `readVoiceLevels` zeros, and `VoiceButton` is drawn disabled; none throws. A theme never hides the caption or
the stop control, and never rewords the AI notice the host speaks once per session.

The session's words are already in its conversation: while it runs on one, `useChatController`'s messages there end
with two ordinary messages, `voice-live-user` (what the member is saying) and `voice-live-assistant` (what Auto is
saying), which go once the turn's saved rows land. Draw them as any message; never draw `heard` and `reply` beside the
conversation as well, which would show the words twice. The harness adds them as core does.

## `proactive`

What Auto noticed for the person, for a theme's own placements of the proactive surfaces (SDK 1.3.0: `engines.sdk`
`^1.3.0`, and `proactive` in `uses`; the cards area's defaults above draw the same data). Reads and writes hand back the
page areas' frozen views (below). The words in these shapes are the server's, in the person's language; a suggestion's
title and detail and the brief's rows are Auto's words: draw them as text and mark them `data-ai-generated`.
`useSuggestions` is the signed-in person's own open suggestions, never a row addressed to someone else.

| Name | What it is |
|---|---|
| `useBrief` | The day's brief (Brief@1: the date, the greeting, Auto's Read, five sections of rows, their exact counts, the labels) once the host has opened it; reading it never builds one. |
| `useReadiness`, `useCheckReadiness` | What Auto depends on (Readiness@1: each item ready, not checked or needs setup, with its in-app fix), and Check again, which the server limits. |
| `useSuggestions`, `useStartSuggestion`, `useHideSuggestion` | The open suggestions, newest first, and Start and Hide (with the reason the person picked). An id that isn't a suggestion's, or a reason Hide doesn't know, throws before anything is sent. |
| `useCalibration`, `useAnswerCalibration` | What Auto thinks it knows on day one, and Sounds right or Reject one line. `available` is false until the server offers calibration; until then nothing is asked and an answer is refused. |
| `useRateBrief` | SDK 1.4.0 (`engines.sdk` `^1.4.0`): the brief's thumbs up or down, for a theme that draws the brief card itself: `run({ state_hash, rating })` with the brief's `state_hash` and `rating` `up` or `down` (it answers `{ ok }`), through the host's own digest feedback route, the one `BriefCard` posts. Given the brief's `state_hash` (`useRateBrief(brief.state_hash)`), its `rating` is the person's own rating of that brief, `up`, `down` or `null`, read from the server and shared with `BriefCard`'s thumbs: the server keeps one rating per person per brief, and a second press changes it. Without a `state_hash` (none yet, or an empty one while the brief loads) nothing is read and `rating` is `null`. A `state_hash` that isn't some text, or a rating that is neither, throws before anything is sent. |

**No brief is a normal day.** The brief exists only while the workspace's proactive mode is on (shadow or live).
Otherwise the host's open is refused quietly and `useBrief` answers no data, not loading and no error: draw the page as
it is without a brief (a theme's empty chat, its usual panels), never an error or a placeholder. Status reaches the
screen through the status tokens (`DISPLAY_STATE_LABELS`' roles), never `--accent`. In the harness the sample brief
shows by default and `brief=off` (the toolbar's Brief today) shows the day without one.

### In a theme's tests

`@automatos/theme-harness/host` fakes the 1.3.0, 1.4.0, 1.6.0 and 1.8.0 names with controls a test sets and reads back
([theme-harness](../packages/theme-harness/README.md)); `host.reset()` puts each back:

| To test | Set it with | Read back |
|---|---|---|
| The brief, readiness, suggestions | `host.setPageQuery('useBrief', { data: brief })` (also `'useReadiness'`, `'useSuggestions'`); `'idle'` for a day with no brief; until set, loading | `host.pageAsks()` |
| Start, Hide, Check again | `host.setPageAction('useStartSuggestion', …)` (also `'useHideSuggestion'`, `'useCheckReadiness'`) | `host.pageRuns()`, with the variables core would send |
| Calibration | `host.setCalibration(calibration)`; `null`, the default, offers none | `host.pageRuns()` |
| Listen reading the brief | `host.setBriefReading(true)` (or a press of Listen) | `data-voice-speaking` on `BriefVoice`'s root |
| The row Auto reads (1.4.0) | `host.setBriefRow(index)`, `null` between rows | `data-voice-row` on `BriefVoice`'s root, and what `onSpeakingRow` heard |
| The person's rating (1.4.0) | `host.setBriefRating(brief.state_hash, 'up')` (`'down'`, or `null`, the default) | `useRateBrief(brief.state_hash).rating` and `BriefCard`'s thumbs; each `useRateBrief` post in `host.pageRuns()` as the body core sends, `{state_hash, rating}` with 1 for up and -1 for down (`BriefFeedbackBody`), and each press of `BriefCard`'s thumbs in `host.cardActions()` |
| A message's parts (1.4.0) | a stored message's `parts` in the conversations a test sets (`host.setConversations`); or `AUTO_THREAD`, a made-up Auto thread whose messages carry a `brief@1`, a `suggestion@1` and a `reply_chips@1` part: `host.setConversations(AUTO_THREAD)`, then `host.setSearchParams('chatId=' + AUTO_THREAD_CHAT_ID)` | `message.knownParts` |
| The cards' presses | | `host.cardActions()` (Start and Hide go through the area's hooks) |
| What a reply carries (1.6.0) | `host.setReplyWordsInExtras(true)` (or a function of the message and `skip`; false, the default) for what `replyWordsAreInExtras` answers | `[data-reply-extras]`, a hidden marker the fake `ReplyExtras` draws under each of Auto's replies with `data-message-id`, `data-skip` and `data-on-reply`; `host.replyExtrasDrawn()`, the props of each render (call its `onReply` to test a chip); `host.replyWordsAsked()` |
| The menu's sub-entries (1.8.0) | `host.setPathname('/agents/org-chart')` for the page; the harness's menu gives `cmd`, `agents` and `kb` their `children` as core's does, and `host.setCoreNav(nav)` sets a menu of the test's own, `children` included | `useCoreNav()`, `resolveActiveNavId(path)` and `resolveActiveNavChildId(path)` (`/agents`, `/agents/new` and `/agents/12` give `agents/roster`) |

## Page areas

The data the core pages read, for a theme's own or cloned version of them ([page-inventory.md](page-inventory.md)).
Each hook wraps the core hook the page reads, with the same endpoints, cache and polling (its filters are compared by
value, so a new object with the same values each render asks for nothing new), and hands back a frozen view:
a query is `{ data, isLoading, isFetching, error, refetch }` (data null until it answers, the error as its message),
an action `{ run, runAsync, isRunning, error, result, reset }`. An id the host can't use is refused before anything is
sent.

### `pages/agents` (`uses`: `pages-agents`)

| Name | What it is |
|---|---|
| `useAgents` | The workspace's agents, as the core roster lists them. SDK 1.5.0: each agent's `configuration`, whose `runtime` `'cli'` marks a session agent (above, `chat`). SDK 1.8.0: `RosterAgent` no longer declares `priority_level` (it never did anything, and it is leaving the API's answers); a theme that reads it no longer compiles against 1.8.0, so delete the read. A theme already built keeps loading. |
| `useAgentStats` | The agent counts (total, active, inactive, by type). The core page draws no counts; the hook stays for a theme's own page. |

### `pages/assignments` (`uses`: `pages-assignments`)

| Name | What it is |
|---|---|
| `useMissions` | The workspace's Missions, polled as the core list is. |
| `useMission` | One Mission with its tasks and recent events. |
| `useMissionField`, `useFieldQuery` | A Mission's field (or the workspace's), and which of its patterns fire for a query. |
| `useRecommendedAssignments` | The recommended Playbooks and Missions. |
| `useApproveMission`, `useRejectMission` | Approve a Mission's plan, or reject it with the reason. |
| `usePauseMission`, `useResumeMission`, `useCancelMission` | Pause, resume or cancel a Mission. |
| `useReplanMission`, `useRerunMission` | Plan a failed Mission again; start a new one from a finished one. |
| `useSaveAsRoutine` | Save a Mission as a reusable routine. |
| `useUpdateMissionSettings` | Change a Mission's settings. |

A Mission row carries where it stands (`display_state`), what happens next (`next_step`) and what Try again does
(`retry`) since SDK 1.3.0; `StatusLabel` draws them.

### `pages/documents` (`uses`: `pages-documents`)

| Name | What it is |
|---|---|
| `useDocuments`, `useDocumentStats` | The knowledge documents (or one team's), and the totals. |
| `useUploadDocument`, `useDeleteDocument` | Upload a file into the knowledge base; delete a document. |
| `useTeams`, `useDocumentTeamCounts` | The workspace's teams, and how many documents each can read. |
| `useCloudConnections`, `useTriggerSync`, `useSelectRootFolder` | The connected cloud folders, a sync now, and the folder a connection syncs from. |
| `useDatabaseKnowledge` | The database sources and query templates, and the page's calls on them. |

### `pages/playbooks` (`uses`: `pages-playbooks`)

| Name | What it is |
|---|---|
| `useWorkflowPlaybooks`, `useWorkflowPlaybook` | The workspace's Playbooks, and one with its steps. |
| `usePlaybookExecutions` | A Playbook's runs, newest first. |
| `useCreatePlaybook`, `useUpdatePlaybook`, `useDeletePlaybook` | Create, change or delete a Playbook. |
| `useExecutePlaybook` | Run a Playbook now. |

### `pages/command-center` (`uses`: `pages-command-center`)

| Name | What it is |
|---|---|
| `useActivityFeed` | The workspace's runs (chats, routines, Playbooks, Missions, tasks), newest first. |
| `useActivityStats`, `useActivitySchedule` | The stats strip's numbers for a period; what runs next. |
| `useQuestions` | The open questions waiting for an answer. |
| `useNeedsYou` | The one Needs-you number and the rows behind it. |
| `useWatches` | The live watches. |
| `useBoardEventStream` | Keeps the board's event stream open while the page is mounted; its pushes arrive as `useHostEvent('board-changed')`. |
