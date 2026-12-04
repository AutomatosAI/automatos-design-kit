/**
 * PRD-261 B-02b: the core nav the harness's useCoreNav, resolveActiveNavId and resolveActiveNavChildId read: core's
 * Studio menu (frontend/lib/studio-menu.ts:68-90 at 101a0bf33f64fb4f89af81b4293415be60b661ac) as data, without icons,
 * and the three filters core's internal/core-nav.ts:64 applies: the edition's routes (lib/auth-edition.ts
 * SAAS_ONLY_ROUTES, the ones the menu holds), the admin role gate and the plan-tier exposure (every gated item
 * shown, as a plan that offers them). The Docs link points at an example host: it is fake data.
 *
 * SDK 1.8.0 (PRD-291): Agent Management and Knowledge Base carry their sub-entries (`children`) as core's menu serves
 * them, from orchestrator/services/core_menu/entries.py:140-151 at 45129f3e50a68db22de4612e6e4602ee89f94c69, and the
 * active sub-entry is found by core's rule there, frontend/lib/menu/active.ts:20 and :53-88: within the item a path
 * belongs to, the child whose address is the longest match. The menu's Rooms entry is left out, as an install serves
 * it only while rooms are switched on.
 *
 * PRD-292: Command Centre carries its seven sections as sub-entries, from entries.py:134-142 (CMD_CHILDREN) at
 * bcf082930: Summary at `/command-center`, the others at `/command-center/<slug>`. By the same rule,
 * `/command-center` and an unknown section's address give Summary; `/activity`, which the item also owns, gives none.
 */
import type { CoreNav, CoreNavChild, CoreNavItem, HostEdition } from '@automatos/theme-sdk'

interface MenuEntry {
  readonly id: string
  readonly label: string
  readonly desc?: string
  readonly href: string
  readonly group?: string
  readonly external?: boolean
  readonly requiredRole?: 'admin'
  readonly children?: readonly CoreNavChild[]
}

/** entries.py:75: a sub-entry, `<item id>/<slug>`, active on its own address. */
const child = (id: string, label: string, href: string): CoreNavChild => Object.freeze({ id, label, href })

/** entries.py:134-142 at bcf082930 (CMD_CHILDREN, PRD-292). */
const CMD_CHILDREN: readonly CoreNavChild[] = Object.freeze([
  child('cmd/summary', 'Summary', '/command-center'),
  child('cmd/board', 'Board', '/command-center/board'),
  child('cmd/calendar', 'Calendar', '/command-center/calendar'),
  child('cmd/activity', 'Activity', '/command-center/activity'),
  child('cmd/watchlist', 'Watchlist', '/command-center/watchlist'),
  child('cmd/questions', 'Questions', '/command-center/questions'),
  child('cmd/governance', 'Governance', '/command-center/governance'),
])

/** entries.py:140-143. */
const AGENTS_CHILDREN: readonly CoreNavChild[] = Object.freeze([
  child('agents/roster', 'Roster', '/agents'),
  child('agents/org-chart', 'Org Chart', '/agents/org-chart'),
  child('agents/skills', 'Skills', '/agents/skills'),
])

/** entries.py:146-151. */
const KB_CHILDREN: readonly CoreNavChild[] = Object.freeze([
  child('kb/documents', 'Documents', '/documents'),
  child('kb/database', 'Database', '/documents/database'),
  child('kb/codegraph', 'CodeGraph', '/documents/codegraph'),
  child('kb/knowledge-graph', 'Knowledge Graph', '/documents/knowledge-graph'),
  child('kb/memory', 'Memory', '/documents/memory'),
])

const MENU_PRIMARY: readonly MenuEntry[] = Object.freeze([
  { id: 'chat', label: 'Chat', desc: 'Your AI workspace', href: '/chat', group: 'OPERATIONS' },
  { id: 'cmd', label: 'Command Centre', desc: 'Your AI workforce at a glance', href: '/command-center', group: 'OPERATIONS', children: CMD_CHILDREN },
  { id: 'assign', label: 'Assignments', desc: 'Plan, schedule & orchestrate', href: '/assignments', group: 'OPERATIONS' },
  { id: 'deliv', label: 'Deliverables', desc: 'Files, code & agent output', href: '/deliverables', group: 'OPERATIONS' },
  { id: 'agents', label: 'Agent Management', desc: 'Manage AI agents and skills', href: '/agents', group: 'WORKFORCE', children: AGENTS_CHILDREN },
  { id: 'tools', label: 'Tools & Integrations', desc: 'Development and utility tools', href: '/tools', group: 'WORKFORCE' },
  { id: 'kb', label: 'Knowledge Base', desc: 'Documents, databases & code', href: '/documents', group: 'WORKFORCE', children: KB_CHILDREN },
  { id: 'market', label: 'Marketplace', desc: 'Discover agents, playbooks', href: '/marketplace', group: 'WORKFORCE' },
  { id: 'team', label: 'Team Management', desc: 'Manage workspace members', href: '/team', group: 'WORKSPACE' },
  { id: 'analytics', label: 'Analytics', desc: 'Performance, costs & insights', href: '/analytics', group: 'WORKSPACE' },
  { id: 'admin', label: 'Workspace Admin', desc: 'Manage all workspaces', href: '/admin/workspaces', group: 'WORKSPACE', requiredRole: 'admin' },
])

const MENU_FOOTER: readonly MenuEntry[] = Object.freeze([
  { id: 'docs', label: 'Docs', href: 'https://docs.example.com', external: true },
  { id: 'settings', label: 'Settings', desc: 'Profile, API keys, preferences', href: '/settings', requiredRole: 'admin' },
])

/** lib/auth-edition.ts:56: the hosted-edition routes the menu names, which the local edition leaves out. */
const SAAS_ONLY_ROUTES: readonly string[] = Object.freeze(['/admin/workspaces', '/team'])

/** studio-menu.ts:96-105: the paths that belong to an item other than the one their href names. */
const PATH_OWNERS: readonly (readonly [prefix: string, id: string])[] = Object.freeze([
  ['/chat', 'chat'],
  ['/missions/', 'assign'],
  ['/activity', 'cmd'],
  ['/marketplace', 'market'],
  ['/admin', 'admin'],
  ['/playbooks', 'assign'],
  ['/settings', 'settings'],
  ['/deliverables', 'deliv'],
])

/** active.ts:17: no prefix matches. */
const NO_MATCH = -1

const isUnder = (path: string, prefix: string): boolean => path === prefix || path.startsWith(`${prefix}/`)

function inEdition(item: MenuEntry, edition: HostEdition): boolean {
  return edition === 'saas' || !SAAS_ONLY_ROUTES.some((prefix) => isUnder(item.href, prefix))
}

/** internal/core-nav.ts:48 at 45129f3e5: a sub-entry as the SDK hands it out, `{ id, label, href }`, frozen. */
function toCoreChild(entry: CoreNavChild): CoreNavChild {
  return Object.freeze({ id: entry.id, label: entry.label, href: entry.href })
}

/** internal/core-nav.ts:52 at 45129f3e5: an item, with `children` only when it has sub-entries. */
function toCoreItem(item: MenuEntry): CoreNavItem {
  const core: CoreNavItem = {
    id: item.id,
    label: item.label,
    description: item.desc ?? null,
    href: item.href,
    group: item.group ?? null,
    external: item.external === true,
  }
  if (item.children === undefined) return Object.freeze(core)
  return Object.freeze({ ...core, children: Object.freeze(item.children.map(toCoreChild)) })
}

/** core-nav.ts:64: the menu for this edition and role. */
export function buildCoreNav(edition: HostEdition, isAdmin: boolean): CoreNav {
  const allowed = (item: MenuEntry): boolean => inEdition(item, edition) && (!item.requiredRole || isAdmin)
  return Object.freeze({
    primary: Object.freeze(MENU_PRIMARY.filter(allowed).map(toCoreItem)),
    footer: Object.freeze(MENU_FOOTER.filter(allowed).map(toCoreItem)),
  })
}

/** studio-menu.ts:96: the menu item a path belongs to, or null. */
export function activeMenuId(pathname: string): string | null {
  const owner = PATH_OWNERS.find(([prefix]) => pathname.startsWith(prefix))
  if (owner) return owner[1]
  const item = MENU_PRIMARY.find((entry) => entry.href === pathname || pathname.startsWith(`${entry.href}/`))
  return item?.id ?? null
}

/** active.ts:20: how long a match `prefix` makes for `pathname` (a prefix ending in `/` by plain prefix), or NO_MATCH. */
function matchLength(pathname: string, prefix: string): number {
  if (prefix.endsWith('/')) return pathname.startsWith(prefix) ? prefix.length : NO_MATCH
  return isUnder(pathname, prefix) ? prefix.length : NO_MATCH
}

/**
 * active.ts:53-88: the sub-entry a path belongs to, within the item activeMenuId names: the child whose address is the
 * longest match, or null when that item has no children or none matches. `/agents`, `/agents/new` and `/agents/12`
 * give `agents/roster`.
 */
export function activeChildId(pathname: string): string | null {
  const itemId = activeMenuId(pathname)
  const children = [...MENU_PRIMARY, ...MENU_FOOTER].find((entry) => entry.id === itemId)?.children
  if (children === undefined) return null
  const winner = children.reduce<{ readonly id: string | null; readonly length: number }>(
    (best, entry) => {
      const length = matchLength(pathname, entry.href)
      return length > best.length ? { id: entry.id, length } : best
    },
    { id: null, length: NO_MATCH },
  )
  return winner.id
}
