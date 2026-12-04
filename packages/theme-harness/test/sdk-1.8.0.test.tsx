/**
 * SDK 1.8.0: the menu's sub-entries in the fake navigation area (src/internal/core-menu.ts, after core's
 * core_menu/entries.py and lib/menu/active.ts at 45129f3e50a68db22de4612e6e4602ee89f94c69, and Command Centre's from
 * entries.py CMD_CHILDREN at bcf082930, PRD-292). useCoreNav gives Command Centre, Agent Management and Knowledge Base
 * their `children` as core's menu does, and no other item any; resolveActiveNavChildId
 * names the child whose address is the longest match within the item resolveActiveNavId names, or null; a menu a test
 * sets with setCoreNav keeps its children. And the one removal: RosterAgent no longer declares priority_level, and the
 * sample roster carries none.
 */
import {
  type CoreNav, type CoreNavChild, type CoreNavItem, type RosterAgent, resolveActiveNavChildId, resolveActiveNavId, useCoreNav,
} from '@automatos/theme-sdk'
import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import roster from '../fixtures/agents/roster.json'
import { host } from '../src/host.ts'

const CMD_CHILDREN: readonly CoreNavChild[] = [
  { id: 'cmd/summary', label: 'Summary', href: '/command-center' },
  { id: 'cmd/board', label: 'Board', href: '/command-center/board' },
  { id: 'cmd/calendar', label: 'Calendar', href: '/command-center/calendar' },
  { id: 'cmd/activity', label: 'Activity', href: '/command-center/activity' },
  { id: 'cmd/watchlist', label: 'Watchlist', href: '/command-center/watchlist' },
  { id: 'cmd/questions', label: 'Questions', href: '/command-center/questions' },
  { id: 'cmd/governance', label: 'Governance', href: '/command-center/governance' },
]
const AGENTS_CHILDREN: readonly CoreNavChild[] = [
  { id: 'agents/roster', label: 'Roster', href: '/agents' },
  { id: 'agents/org-chart', label: 'Org Chart', href: '/agents/org-chart' },
  { id: 'agents/skills', label: 'Skills', href: '/agents/skills' },
]
const KB_CHILDREN: readonly CoreNavChild[] = [
  { id: 'kb/documents', label: 'Documents', href: '/documents' },
  { id: 'kb/database', label: 'Database', href: '/documents/database' },
  { id: 'kb/codegraph', label: 'CodeGraph', href: '/documents/codegraph' },
  { id: 'kb/knowledge-graph', label: 'Knowledge Graph', href: '/documents/knowledge-graph' },
  { id: 'kb/memory', label: 'Memory', href: '/documents/memory' },
]
const PARENTS: readonly (readonly [itemId: string, children: readonly CoreNavChild[]])[] = [
  ['cmd', CMD_CHILDREN],
  ['agents', AGENTS_CHILDREN],
  ['kb', KB_CHILDREN],
]

/** A made-up menu a test sets: one item with two sub-entries, one without. */
const SET_NAV: CoreNav = {
  primary: [
    { id: 'people', label: 'People', description: null, href: '/people', group: 'TEAM', external: false, children: [
      { id: 'people/list', label: 'List', href: '/people' },
      { id: 'people/map', label: 'Map', href: '/people/map' },
    ] },
    { id: 'chat', label: 'Chat', description: null, href: '/chat', group: 'TEAM', external: false },
  ],
  footer: [],
}

let shown: CoreNav | null = null

function Menu() {
  shown = useCoreNav()
  return null
}

function drawn(): CoreNav {
  render(<Menu />)
  if (shown === null) throw new Error('The menu was not drawn.')
  return shown
}

const item = (nav: CoreNav, id: string): CoreNavItem | undefined => [...nav.primary, ...nav.footer].find((entry) => entry.id === id)

/** A roster agent's priority_level, which SDK 1.8.0 no longer declares: tsc refuses the read. */
const priorityOf = (agent: RosterAgent): unknown =>
  // @ts-expect-error SDK 1.8.0 removes RosterAgent.priority_level
  agent.priority_level

beforeEach(() => {
  host.reset()
  shown = null
})

describe("the harness's menu, with core's sub-entries", () => {
  it('gives Command Centre, Agent Management and Knowledge Base their children, in order, frozen, and no other item any', () => {
    const nav = drawn()
    expect(item(nav, 'cmd')?.children).toEqual(CMD_CHILDREN)
    expect(item(nav, 'agents')?.children).toEqual(AGENTS_CHILDREN)
    expect(item(nav, 'kb')?.children).toEqual(KB_CHILDREN)
    expect(Object.isFrozen(item(nav, 'cmd')?.children)).toBe(true)
    expect(Object.isFrozen(item(nav, 'agents')?.children)).toBe(true)
    expect(item(nav, 'cmd')?.children?.every((entry) => Object.isFrozen(entry))).toBe(true)
    expect(item(nav, 'kb')?.children?.every((entry) => Object.isFrozen(entry))).toBe(true)
    const parents = new Set(PARENTS.map(([itemId]) => itemId))
    const others = [...nav.primary, ...nav.footer].filter((entry) => !parents.has(entry.id))
    expect(others.length).toBeGreaterThan(0)
    expect(others.filter((entry) => 'children' in entry)).toEqual([])
  })

  it('keeps the children on the hosted edition, for an admin', () => {
    act(() => {
      host.setEdition('saas')
      host.setRole({ isAdmin: true })
    })
    const nav = drawn()
    expect(item(nav, 'team')).toBeDefined()
    expect(item(nav, 'cmd')?.children).toEqual(CMD_CHILDREN)
    expect(item(nav, 'agents')?.children).toEqual(AGENTS_CHILDREN)
    expect(item(nav, 'kb')?.children).toEqual(KB_CHILDREN)
  })
})

describe('resolveActiveNavChildId', () => {
  it.each(PARENTS.flatMap(([itemId, children]) => children.map((entry): [string, string, string] => [entry.href, itemId, entry.id])))(
    'names the child on its own address, %s, within its item',
    (href, itemId, childId) => {
      expect(resolveActiveNavId(href)).toBe(itemId)
      expect(resolveActiveNavChildId(href)).toBe(childId)
    },
  )

  it('gives Roster for an agent of the roster, a new agent and the roster itself; the longest match below a child', () => {
    expect(['/agents', '/agents/12', '/agents/new'].map(resolveActiveNavChildId)).toEqual(['agents/roster', 'agents/roster', 'agents/roster'])
    expect(resolveActiveNavChildId('/agents/skills/writing')).toBe('agents/skills')
    expect(resolveActiveNavChildId('/documents/memory/7')).toBe('kb/memory')
    expect(resolveActiveNavChildId('/documents')).toBe('kb/documents')
  })

  it("gives Command Centre's section by the longest match: Summary on the item's own address and an unknown section's", () => {
    expect(['/command-center', '/command-center/board', '/command-center/questions'].map(resolveActiveNavChildId))
      .toEqual(['cmd/summary', 'cmd/board', 'cmd/questions'])
    expect(resolveActiveNavChildId('/command-center/board/42')).toBe('cmd/board')
    expect(resolveActiveNavChildId('/command-center/unknown')).toBe('cmd/summary')
  })

  it('is null for /activity, which Command Centre owns though none of its sections is at that address', () => {
    expect(resolveActiveNavId('/activity')).toBe('cmd')
    expect(resolveActiveNavChildId('/activity')).toBeNull()
  })

  it('is null for a path no item holds, and for an item without children', () => {
    expect(resolveActiveNavId('/agents-archive')).toBeNull()
    expect(resolveActiveNavChildId('/agents-archive')).toBeNull()
    expect(['/chat', '/tools', '/settings'].map(resolveActiveNavId)).toEqual(['chat', 'tools', 'settings'])
    expect(['/chat', '/tools', '/settings'].map(resolveActiveNavChildId)).toEqual([null, null, null])
  })
})

describe('setCoreNav, with children', () => {
  it("draws a test's menu with its children, while the active ids still read the harness's own menu", () => {
    act(() => host.setCoreNav(SET_NAV))
    const nav = drawn()
    expect(nav).toBe(SET_NAV)
    expect(item(nav, 'people')?.children?.map((entry) => entry.href)).toEqual(['/people', '/people/map'])
    expect(item(nav, 'chat')?.children).toBeUndefined()
    expect(resolveActiveNavChildId('/agents/org-chart')).toBe('agents/org-chart')
  })

  it("goes back to the harness's menu, children included, on null and on reset", () => {
    act(() => host.setCoreNav(SET_NAV))
    act(() => host.setCoreNav(null))
    expect(item(drawn(), 'agents')?.children).toEqual(AGENTS_CHILDREN)
    act(() => host.setCoreNav(SET_NAV))
    expect(shown).toBe(SET_NAV)
    act(() => host.reset())
    expect(item(drawn(), 'kb')?.children).toEqual(KB_CHILDREN)
  })
})

describe('RosterAgent without priority_level', () => {
  it('the sample roster carries none, so a theme reads nothing the type no longer declares', () => {
    expect(roster.length).toBeGreaterThan(0)
    expect(roster.filter((agent) => 'priority_level' in agent)).toEqual([])
    expect(priorityOf(roster[0] as unknown as RosterAgent)).toBeUndefined()
  })
})
