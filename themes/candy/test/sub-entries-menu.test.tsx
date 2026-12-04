// The menu's sub-entries in Candy's sidebar and phone sheet (theme SDK 1.8.0), on the harness's default menu, which
// gives Knowledge Base (in the main list), and Command Centre (PRD-292) and Agent Management (inside More), their
// children.
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { host } from '@automatos/theme-harness/host'

import { Frame } from '../src/frame/frame.tsx'
import { activeMenuIds, buildMenu } from '../src/frame/menu.ts'
import { MORE_LABEL } from '../src/frame/menu-list.tsx'
import { MENU_LABEL, MENU_OPEN } from '../src/frame/phone-bar.tsx'
import { SIDEBAR_LABEL } from '../src/frame/sidebar.tsx'
import { PHONE_WIDTH, resetWindowWidth, setWindowWidth } from './support/window-width.ts'

const KB = 'Knowledge Base'
const AGENT_MANAGEMENT = 'Agent Management'
const COMMAND_CENTRE = 'Command Centre'
const NOTE = ', current section'

function renderFrame(path: string) {
  host.setPathname(path)
  return render(
    <Frame>
      <p>The page</p>
    </Frame>,
  )
}

const sidebar = () => screen.getByRole('navigation', { name: SIDEBAR_LABEL })
const toggle = (label: string, open: boolean) =>
  within(sidebar()).getByRole('button', { name: `${open ? 'Hide' : 'Show'} ${label} pages`, hidden: true })
const listOf = (button: HTMLElement) => document.getElementById(button.getAttribute('aria-controls') ?? '')

beforeEach(() => {
  host.reset()
})

afterEach(() => {
  resetWindowWidth()
})

const entry = (id: string, label: string, href: string, children?: readonly { id: string; label: string; href: string }[]) => ({
  id,
  label,
  description: null,
  href,
  group: null,
  external: false,
  ...(children === undefined ? {} : { children }),
})
// The harness's own default menu has these two items with these children; resolveActiveNav*Id read that one. It gives
// Command Centre its seven too; this menu leaves them out, so cmd stands for a host item without any.
const NAV = {
  primary: [
    entry('chat', 'Chat', '/chat'),
    entry('cmd', 'Command Centre', '/command-center'),
    entry('agents', AGENT_MANAGEMENT, '/agents', [
      { id: 'agents/roster', label: 'Roster', href: '/agents' },
      { id: 'agents/org-chart', label: 'Org Chart', href: '/agents/org-chart' },
      { id: 'agents/skills', label: 'Skills', href: '/agents/skills' },
    ]),
    entry('kb', KB, '/documents', [
      { id: 'kb/documents', label: 'Documents', href: '/documents' },
      { id: 'kb/database', label: 'Database', href: '/documents/database' },
      { id: 'kb/codegraph', label: 'CodeGraph', href: '/documents/codegraph' },
      { id: 'kb/knowledge-graph', label: 'Knowledge Graph', href: '/documents/knowledge-graph' },
      { id: 'kb/memory', label: 'Memory', href: '/documents/memory' },
    ]),
  ],
  footer: [],
}

describe('the menu data', () => {
  it("carries the children of the host's Agent Management and Knowledge Base items, and none for Candy's own pages", () => {
    const menu = buildMenu(NAV)
    const kb = menu.main.find((item) => item.id === 'kb')
    const agents = menu.more.find((item) => item.id === 'agents')
    expect(kb?.children?.map((child) => child.label)).toEqual(['Documents', 'Database', 'CodeGraph', 'Knowledge Graph', 'Memory'])
    expect(agents?.children?.map((child) => child.label)).toEqual(['Roster', 'Org Chart', 'Skills'])
    expect(menu.main.filter((item) => item.id.startsWith('candy-')).every((item) => item.children === undefined)).toBe(true)
    expect(menu.look.children).toBeUndefined()
    expect(menu.more.find((item) => item.id === 'cmd')?.children).toBeUndefined()
  })

  it('names the sub-entry only when the active item has some', () => {
    const menu = buildMenu(NAV)
    expect(activeMenuIds('/documents/memory', menu)).toEqual({ itemId: 'kb', childId: 'kb/memory' })
    expect(activeMenuIds('/agents/skills', menu)).toEqual({ itemId: 'agents', childId: 'agents/skills' })
    expect(activeMenuIds('/x/today', menu)).toEqual({ itemId: 'candy-today', childId: null })
    expect(activeMenuIds('/command-center', menu)).toEqual({ itemId: 'cmd', childId: null })
  })
})

describe('a group in the sidebar', () => {
  it("opens by itself on one of its pages: the name goes to the first sub-entry, the sub-entry is the page, the item only holds it", () => {
    renderFrame('/documents/memory')
    const name = within(sidebar()).getByRole('link', { name: `${KB}${NOTE}` })
    expect(name).toHaveAttribute('href', '/documents')
    expect(name).not.toHaveAttribute('aria-current')
    expect(within(name).getByText(NOTE)).toBeInTheDocument()
    const button = toggle(KB, true)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    const list = listOf(button)
    expect(list).not.toBeNull()
    expect(list).toBeVisible()
    expect(within(list as HTMLElement).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Documents',
      'Database',
      'CodeGraph',
      'Knowledge Graph',
      'Memory',
    ])
    expect(within(list as HTMLElement).getByRole('link', { name: 'Memory' })).toHaveAttribute('aria-current', 'page')
    expect(within(list as HTMLElement).getByRole('link', { name: 'Documents' })).not.toHaveAttribute('aria-current')
  })

  it('opens More and the Agent Management group by itself on /agents/skills', () => {
    renderFrame('/agents/skills')
    const more = within(sidebar()).getByRole('button', { name: MORE_LABEL })
    expect(more).toHaveAttribute('aria-expanded', 'true')
    const button = toggle(AGENT_MANAGEMENT, true)
    expect(button).toBeVisible()
    const list = listOf(button) as HTMLElement
    expect(list).toBeVisible()
    expect(within(list).getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'page')
    expect(within(sidebar()).getByRole('link', { name: `${AGENT_MANAGEMENT}${NOTE}` })).toHaveAttribute('href', '/agents')
    expect(within(sidebar()).getByRole('link', { name: KB })).not.toHaveAttribute('aria-current')
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens More and the Command Centre group by itself on /command-center: Summary is the page, the item only holds it', () => {
    renderFrame('/command-center')
    expect(within(sidebar()).getByRole('button', { name: MORE_LABEL })).toHaveAttribute('aria-expanded', 'true')
    const name = within(sidebar()).getByRole('link', { name: `${COMMAND_CENTRE}${NOTE}` })
    expect(name).toHaveAttribute('href', '/command-center')
    expect(name).not.toHaveAttribute('aria-current')
    const list = listOf(toggle(COMMAND_CENTRE, true)) as HTMLElement
    expect(list).toBeVisible()
    expect(within(list).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Summary', 'Board', 'Calendar', 'Activity', 'Watchlist', 'Questions', 'Governance',
    ])
    expect(within(list).getByRole('link', { name: 'Summary' })).toHaveAttribute('aria-current', 'page')
    expect(toggle(AGENT_MANAGEMENT, false)).toHaveAttribute('aria-expanded', 'false')
  })

  it("makes Command Centre itself the page at /activity, which is its address but no sub-entry's", () => {
    renderFrame('/activity')
    expect(within(sidebar()).getByRole('link', { name: COMMAND_CENTRE })).toHaveAttribute('aria-current', 'page')
    expect(toggle(COMMAND_CENTRE, true)).toHaveAttribute('aria-expanded', 'true')
    expect(within(sidebar()).getByRole('link', { name: 'Activity' })).not.toHaveAttribute('aria-current')
  })

  it("keeps every group's list in the document, hidden and not expanded, on Candy's own Today page", () => {
    renderFrame('/x/today')
    for (const label of [KB, COMMAND_CENTRE, AGENT_MANAGEMENT]) {
      const button = toggle(label, false)
      expect(button).toHaveAttribute('aria-expanded', 'false')
      const list = listOf(button)
      expect(list).not.toBeNull()
      expect(list).toHaveAttribute('hidden')
    }
  })

  it("opens on its toggle without going anywhere, the list's id the toggle's aria-controls", () => {
    renderFrame('/x/today')
    const before = host.navigations().length
    fireEvent.click(toggle(KB, false))
    const button = toggle(KB, true)
    const list = listOf(button) as HTMLElement
    expect(list.tagName).toBe('UL')
    expect(list).toBeVisible()
    expect(host.navigations().length).toBe(before)
    fireEvent.click(button)
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens one group without closing another', () => {
    renderFrame('/documents/memory')
    fireEvent.click(within(sidebar()).getByRole('button', { name: MORE_LABEL }))
    fireEvent.click(toggle(AGENT_MANAGEMENT, false))
    expect(toggle(KB, true)).toHaveAttribute('aria-expanded', 'true')
    expect(toggle(AGENT_MANAGEMENT, true)).toHaveAttribute('aria-expanded', 'true')
  })

  it('gives no two elements one id with More and both groups open', () => {
    renderFrame('/agents/skills')
    fireEvent.click(toggle(KB, false))
    const ids = Array.from(document.querySelectorAll('[id]')).map((element) => element.id)
    expect(ids.length).toBeGreaterThanOrEqual(3)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('hides the group with More when More is closed', () => {
    renderFrame('/x/today')
    fireEvent.click(within(sidebar()).getByRole('button', { name: MORE_LABEL }))
    fireEvent.click(toggle(AGENT_MANAGEMENT, false))
    expect(toggle(AGENT_MANAGEMENT, true)).toBeVisible()
    fireEvent.click(within(sidebar()).getByRole('button', { name: MORE_LABEL }))
    expect(toggle(AGENT_MANAGEMENT, true)).not.toBeVisible()
  })

  it('draws an item without sub-entries as before', () => {
    renderFrame('/assignments')
    const link = within(sidebar()).getByRole('link', { name: 'Assignments' })
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toHaveAttribute('href', '/assignments')
    expect(within(sidebar()).queryByRole('button', { name: /Assignments pages/, hidden: true })).toBeNull()
    expect(within(link).queryByText(NOTE)).toBeNull()
  })

  it("walks the arrow keys through the name, the toggle and the sub-entries of an open group, and past a closed one's", () => {
    renderFrame('/documents/memory')
    const name = within(sidebar()).getByRole('link', { name: `${KB}${NOTE}` })
    name.focus()
    const press = (key: string) => fireEvent.keyDown(document.activeElement as HTMLElement, { key })
    press('ArrowDown')
    expect(document.activeElement).toBe(toggle(KB, true))
    press('ArrowDown')
    expect(document.activeElement).toBe(within(sidebar()).getByRole('link', { name: 'Documents' }))
    press('ArrowDown')
    expect(document.activeElement).toBe(within(sidebar()).getByRole('link', { name: 'Database' }))
    fireEvent.click(toggle(KB, true))
    name.focus()
    press('ArrowDown')
    expect(document.activeElement).toBe(toggle(KB, false))
    press('ArrowDown')
    expect(document.activeElement).toBe(within(sidebar()).getByRole('link', { name: 'Look' }))
  })

  it("skips a closed More's group when the arrow keys wrap, and reaches it once More and the group are open", () => {
    renderFrame('/x/today')
    const look = within(sidebar()).getByRole('link', { name: 'Look' })
    look.focus()
    fireEvent.keyDown(look, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(within(sidebar()).getByRole('link', { name: 'Today' }))
    fireEvent.click(within(sidebar()).getByRole('button', { name: MORE_LABEL }))
    fireEvent.click(toggle(AGENT_MANAGEMENT, false))
    const name = within(sidebar()).getByRole('link', { name: AGENT_MANAGEMENT })
    name.focus()
    fireEvent.keyDown(name, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(toggle(AGENT_MANAGEMENT, true))
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(within(sidebar()).getByRole('link', { name: 'Roster' }))
  })

  it('holds a closed choice between the item\'s own pages, and drops it after another item and a return', () => {
    renderFrame('/documents')
    fireEvent.click(toggle(KB, true))
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/documents/database'))
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/x/today'))
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/documents'))
    expect(toggle(KB, true)).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('a group on the phone sheet', () => {
  beforeEach(() => setWindowWidth(PHONE_WIDTH))

  it('draws the same group, and a press on its toggle leaves the sheet open', () => {
    renderFrame('/documents/memory')
    fireEvent.click(screen.getByRole('button', { name: MENU_OPEN }))
    const menu = screen.getByRole('navigation', { name: MENU_LABEL })
    expect(within(menu).getByRole('link', { name: `${KB}${NOTE}` })).toHaveAttribute('href', '/documents')
    const button = within(menu).getByRole('button', { name: `Hide ${KB} pages` })
    const list = document.getElementById(button.getAttribute('aria-controls') ?? '') as HTMLElement
    expect(within(list).getByRole('link', { name: 'Memory' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(button)
    expect(screen.getByRole('navigation', { name: MENU_LABEL })).toBeInTheDocument()
    expect(within(menu).getByRole('button', { name: `Show ${KB} pages` })).toHaveAttribute('aria-expanded', 'false')
    expect(list).toHaveAttribute('hidden')
  })
})
