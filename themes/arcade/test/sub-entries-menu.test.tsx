// The pause menu's sub-entries (Arcade 1.3.0, SDK 1.8.0) on the harness's own menu, which gives Command Centre
// (PRD-292), Agent Management and Knowledge Base their children: a group's name, its toggle, the list under it, which one is the page, what the
// person's choice does, the arrow keys, and the handheld's menu drawing the same group.
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { host } from '@automatos/theme-harness/host'

import { MENU_WORD } from '../src/frame/controls.tsx'
import { Frame } from '../src/frame/frame.tsx'
import { MENU_LABEL } from '../src/frame/pause-menu.tsx'
import { PHONE_MENU_LABEL } from '../src/frame/phone-menu.tsx'
import { PHONE_WIDTH, resetWindowWidth, setWindowWidth } from './support/window-width.ts'

const SHOW_CMD = 'Show Command Centre pages'
const HIDE_CMD = 'Hide Command Centre pages'
const CMD_HOLDING = 'Command Centre, current section'
const SHOW_AGENTS = 'Show Agent Management pages'
const HIDE_AGENTS = 'Hide Agent Management pages'
const SHOW_KB = 'Show Knowledge Base pages'
const AGENTS_HOLDING = 'Agent Management, current section'
const KB_HOLDING = 'Knowledge Base, current section'

function renderFrame(path: string) {
  host.setPathname(path)
  return render(
    <Frame>
      <p>The page</p>
    </Frame>,
  )
}

function pauseMenu(): HTMLElement {
  return screen.getByRole('navigation', { name: MENU_LABEL })
}

function listOf(toggle: HTMLElement): HTMLElement {
  const id = toggle.getAttribute('aria-controls')
  const list = id === null ? null : document.getElementById(id)
  if (list === null) throw new Error('aria-controls names nothing in the document')
  return list
}

beforeEach(() => {
  host.reset()
})

afterEach(() => {
  resetWindowWidth()
})

describe('the pause menu: which one is the page', () => {
  it('opens Agent Management at /agents: Roster is the page, the item holds it and does not claim it', () => {
    renderFrame('/agents')
    const menu = pauseMenu()
    const name = within(menu).getByRole('link', { name: AGENTS_HOLDING })
    expect(name).toHaveAttribute('href', '/agents')
    expect(name).not.toHaveAttribute('aria-current')
    const roster = within(menu).getByRole('link', { name: 'Roster' })
    expect(roster).toHaveAttribute('aria-current', 'page')
    expect(roster.textContent).toBe('▶Roster')
    expect(within(menu).getByRole('button', { name: HIDE_AGENTS })).toHaveAttribute('aria-expanded', 'true')
    expect(within(menu).getByRole('link', { name: 'Org Chart' })).not.toHaveAttribute('aria-current')
  })

  it('makes Skills the page at /agents/skills', () => {
    renderFrame('/agents/skills')
    const menu = pauseMenu()
    expect(within(menu).getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('link', { name: 'Roster' })).not.toHaveAttribute('aria-current')
  })

  it('has Knowledge Base hold the page and Memory be it at /documents/memory, Agent Management closed', () => {
    renderFrame('/documents/memory')
    const menu = pauseMenu()
    const name = within(menu).getByRole('link', { name: KB_HOLDING })
    expect(name).toHaveAttribute('href', '/documents')
    expect(name).not.toHaveAttribute('aria-current')
    expect(within(menu).getByRole('link', { name: 'Memory' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('button', { name: SHOW_AGENTS })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens Command Centre at /command-center: Summary is the page, the item holds it and does not claim it', () => {
    renderFrame('/command-center')
    const menu = pauseMenu()
    const name = within(menu).getByRole('link', { name: CMD_HOLDING })
    expect(name).toHaveAttribute('href', '/command-center')
    expect(name).not.toHaveAttribute('aria-current')
    expect(within(menu).getByRole('link', { name: 'Summary' })).toHaveAttribute('aria-current', 'page')
    const toggle = within(menu).getByRole('button', { name: HIDE_CMD })
    expect(within(listOf(toggle)).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/command-center', '/command-center/board', '/command-center/calendar', '/command-center/activity',
      '/command-center/watchlist', '/command-center/questions', '/command-center/governance',
    ])
  })

  it("makes Board the page at /command-center/board, and the item itself the page at /activity, which is no child's", () => {
    renderFrame('/command-center/board')
    expect(within(pauseMenu()).getByRole('link', { name: 'Board' })).toHaveAttribute('aria-current', 'page')
    act(() => host.setPathname('/activity'))
    const menu = pauseMenu()
    expect(within(menu).getByRole('link', { name: 'Command Centre' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('link', { name: 'Board' })).not.toHaveAttribute('aria-current')
    expect(within(menu).getByRole('button', { name: HIDE_CMD })).toHaveAttribute('aria-expanded', 'true')
  })

  it("draws an item without sub-entries as before: a link, the page when it is, and no toggle", () => {
    renderFrame('/tools')
    const menu = pauseMenu()
    expect(within(menu).getByRole('link', { name: /Tools/ })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).queryByRole('button', { name: /Tools/ })).toBeNull()
    expect(within(menu).getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      SHOW_CMD, SHOW_AGENTS, SHOW_KB,
    ])
  })
})

describe('the pause menu: opening and closing', () => {
  it("keeps every list in the document, hidden, at Arcade's own Chat page", () => {
    renderFrame('/chat')
    const menu = pauseMenu()
    for (const name of [SHOW_CMD, SHOW_AGENTS, SHOW_KB]) {
      const toggle = within(menu).getByRole('button', { name })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      const list = listOf(toggle)
      expect(list.tagName).toBe('UL')
      expect(list).toHaveAttribute('hidden')
      expect(within(list).getAllByRole('link', { hidden: true }).length).toBeGreaterThan(1)
    }
  })

  it("opens a group on its toggle without navigating, the toggle controlling the list by id", () => {
    renderFrame('/chat')
    const toggle = within(pauseMenu()).getByRole('button', { name: SHOW_AGENTS })
    const list = listOf(toggle)
    fireEvent.click(toggle)
    expect(host.navigations()).toEqual([])
    const open = within(pauseMenu()).getByRole('button', { name: HIDE_AGENTS })
    expect(open).toHaveAttribute('aria-expanded', 'true')
    expect(open.getAttribute('aria-controls')).toBe(list.id)
    expect(list).not.toHaveAttribute('hidden')
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/agents', '/agents/org-chart', '/agents/skills',
    ])
  })

  it('holds a closed choice between the item\'s own pages and drops it after leaving for another item', () => {
    renderFrame('/agents')
    fireEvent.click(within(pauseMenu()).getByRole('button', { name: HIDE_AGENTS }))
    expect(within(pauseMenu()).getByRole('button', { name: SHOW_AGENTS })).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/agents/org-chart'))
    expect(within(pauseMenu()).getByRole('button', { name: SHOW_AGENTS })).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/tools'))
    act(() => host.setPathname('/agents'))
    expect(within(pauseMenu()).getByRole('button', { name: HIDE_AGENTS })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('the pause menu: the arrow keys', () => {
  it('stops on the name, the toggle and the visible sub-entries, and skips a closed group\'s', () => {
    renderFrame('/chat')
    const menu = pauseMenu()
    const name = within(menu).getByRole('link', { name: 'Agent Management' })
    name.focus()
    fireEvent.keyDown(name, { key: 'ArrowDown' })
    const toggle = within(menu).getByRole('button', { name: SHOW_AGENTS })
    expect(toggle).toHaveFocus()
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    expect(within(menu).getByRole('link', { name: /Tools/ })).toHaveFocus()

    toggle.focus()
    fireEvent.click(toggle)
    const opened = within(menu).getByRole('button', { name: HIDE_AGENTS })
    fireEvent.keyDown(opened, { key: 'ArrowDown' })
    expect(within(menu).getByRole('link', { name: 'Roster' })).toHaveFocus()
    fireEvent.keyDown(within(menu).getByRole('link', { name: 'Roster' }), { key: 'ArrowUp' })
    expect(opened).toHaveFocus()
  })
})

describe('the handheld\'s menu', () => {
  beforeEach(() => setWindowWidth(PHONE_WIDTH))

  it('draws the same group, its toggle leaving the menu open, and a followed link closing it', () => {
    renderFrame('/chat')
    fireEvent.click(screen.getByRole('button', { name: new RegExp(MENU_WORD) }))
    const menu = screen.getByRole('navigation', { name: PHONE_MENU_LABEL })
    const toggle = within(menu).getByRole('button', { name: SHOW_AGENTS })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(listOf(toggle)).toHaveAttribute('hidden')
    fireEvent.click(toggle)
    expect(screen.getByRole('navigation', { name: PHONE_MENU_LABEL })).toBe(menu)
    expect(host.navigations()).toEqual([])
    expect(within(menu).getByRole('button', { name: HIDE_AGENTS })).toHaveAttribute('aria-expanded', 'true')
    expect(within(menu).getByRole('link', { name: 'Org Chart' })).toHaveAttribute('href', '/agents/org-chart')
    fireEvent.click(within(menu).getByRole('link', { name: 'Skills' }))
    expect(screen.queryByRole('navigation', { name: PHONE_MENU_LABEL })).toBeNull()
  })
})
