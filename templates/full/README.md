# The full template

`automatos-theme new <publisher/name> --template full` makes a theme from `themes/play` itself, de-branded, each time
it runs (`packages/theme-cli/src/new/full.ts`), so this template is never a copy of Play that drifts from it. This
folder holds only what the theme gets beside Play's own files:

| Path | What it is |
|---|---|
| `template.json` | What is taken from Play (`copy`), the renames (`keep`, `renames`), the text put into Play's files (`patches`: the `/agents` page registered, and the style sheet's ring colours read through `ring-vars.ts`), the `theme.json` entries added (`pages`, `uses`) and what `--mascot none` changes (`noMascot`) |
| `code/` | Files in Play's own words (its `--pl-*` variables, its component names), added to Play's before the renames and renamed with them: the `/agents` clone (`src/components/agents/`, cloned from core's `components/agents/studio/agent-management-studio.tsx`) and its test on the harness, the tests' setup, and `src/lib/looks/ring-vars.ts`, which hands `@automatos/mascot`'s `ringColour` the look's variables under the package's own names (`RING_VARS`, which keep Play's prefix) |
| `files/` | The new theme's own files: its README, CHANGELOG, the clips' NOTICE and its `.gitignore`, with their placeholders filled and never renamed |
| `no-mascot/` | The code `--mascot none` puts in place of Auto's drawing: his caption alone, and no mascot section in the style sheet |

The `/agents` clone is the Roster alone, as core's page is since PRD-291: the head with Refresh and New agent, then
the search, the status pills (All, Active, Paused, and Needs attention while an agent cannot run) and Grid or List,
over the agents `useAgents` gives. It draws no number cards and no tabs. A card opens the agent's own page,
`/agents/<id>`, and New agent the form at `/agents/new`; both are the host's pages, drawn inside the theme's frame, as
are Org Chart (`/agents/org-chart`) and Skills (`/agents/skills`), which the frame's menu reaches as sub-entries (the
theme asks for SDK `^1.8.0`, as Play does). Its `keepCorePage` names core's own list for `/agents` (`tab`, `agent`,
`panel`, `agent_id`): an old link carrying one of them draws core's page, which sends it on to the new address.

The clone draws what the SDK's `pages/agents` area gives, so it is a close copy of core's Roster, not all of it. Its
search matches an agent's tags where core's matches its tools, skills and plugins. An agent reads Error from the
list's own reason (`unavailable`) alone: core also reads Error for an agent whose model cannot answer, which the SDK
does not hand out. It draws no pin mark, model, session badge or icon, and shows the category as it is stored.

A rename turns one of Play's names into the theme's: `html.play` into `html.<class>`, `--pl-*` into `--<class>-*` (and
the look catalogue's prefix, `'pl'`, into `'<class>'`, so the variables its look code makes are the theme's too),
`play-` file names, keyframes and font families into `<class>-`, `PlayFrame` into `<Name>Frame`, `PLAY_*` into
`<NAME>_*`, Play in words into the theme's name. Each runs once over every text and path, in one pass, and `new`
refuses a theme whose renames would merge two of Play's names. A Play change that a patch's anchor no longer matches
fails the kit's tests (`tests/template-full.test.ts`), which build, pack and check a theme made from this template.
