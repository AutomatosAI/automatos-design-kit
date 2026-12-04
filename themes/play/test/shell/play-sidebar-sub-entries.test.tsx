// Play 1.7.0 (theme SDK 1.8.0): the sidebar's sub-entries. Command Centre (PRD-292), Agent Management and Knowledge
// Base carry sub-entries in the harness's default menu (core's own); each is drawn as a group: its name a link to the first sub-entry, a toggle
// beside it, the list under it. A file of its own: play-sidebar.test.tsx is a test moved from core, and its cases are
// counted by the ledger (test/moved-from-core/shell.json). Roles, attributes and text only (CSS modules are proxies).
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { PlaySidebar } from '../../src/components/play/shell/play-sidebar.tsx'
import { host } from '@automatos/theme-harness/host'

function renderSidebar() {
  return render(<PlaySidebar />)
}

beforeEach(() => {
  host.reset()
})

describe('Play sidebar — sub-entries (Play 1.7.0, SDK 1.8.0)', () => {
  const main = (): HTMLElement => screen.getByRole('navigation', { name: 'Main' })
  const toggle = (name: string): HTMLElement => within(main()).getByRole('button', { name })
  const listOf = (button: HTMLElement): HTMLElement => {
    const list = document.getElementById(button.getAttribute('aria-controls') ?? '')
    if (list === null) throw new Error('The toggle names no list.')
    return list
  }
  const pageLinks = (): string[] =>
    within(main()).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent ?? '')

  it('at /agents opens Agent Management: the name links to /agents, Roster is the page, the item holds it', () => {
    host.setPathname('/agents')
    renderSidebar()
    const button = toggle('Hide Agent Management pages')
    expect(button).toHaveAttribute('aria-expanded', 'true')
    const list = listOf(button)
    expect(list).not.toHaveAttribute('hidden')
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/agents', '/agents/org-chart', '/agents/skills'])
    expect(within(list).getByRole('link', { name: 'Roster' })).toHaveAttribute('aria-current', 'page')
    const name = within(main()).getByRole('link', { name: /^Agent Management/ })
    expect(name).toHaveAttribute('href', '/agents')
    expect(name).not.toHaveAttribute('aria-current')
    expect(name).toHaveTextContent('Agent Management, current section')
    expect(name).toHaveAccessibleName('Agent Management, current section')
    expect(pageLinks()).toEqual(['Roster'])
  })

  it('at /agents/skills the page is Skills', () => {
    host.setPathname('/agents/skills')
    renderSidebar()
    expect(pageLinks()).toEqual(['Skills'])
    expect(toggle('Hide Agent Management pages')).toHaveAttribute('aria-expanded', 'true')
  })

  it('at /documents/memory Knowledge Base holds the page and Memory is the page, and Agent Management stays shut', () => {
    host.setPathname('/documents/memory')
    renderSidebar()
    expect(pageLinks()).toEqual(['Memory'])
    expect(within(main()).getByRole('link', { name: /^Knowledge Base/ })).toHaveTextContent('Knowledge Base, current section')
    expect(toggle('Hide Knowledge Base pages')).toHaveAttribute('aria-expanded', 'true')
    expect(toggle('Show Agent Management pages')).toHaveAttribute('aria-expanded', 'false')
  })

  it('at /command-center opens Command Centre: the name links to /command-center, Summary is the page', () => {
    host.setPathname('/command-center')
    renderSidebar()
    const button = toggle('Hide Command Centre pages')
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(within(listOf(button)).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/command-center', '/command-center/board', '/command-center/calendar', '/command-center/activity',
      '/command-center/watchlist', '/command-center/questions', '/command-center/governance',
    ])
    const name = within(main()).getByRole('link', { name: /^Command Centre/ })
    expect(name).toHaveAttribute('href', '/command-center')
    expect(name).not.toHaveAttribute('aria-current')
    expect(name).toHaveTextContent('Command Centre, current section')
    expect(pageLinks()).toEqual(['Summary'])
  })

  it('at /command-center/board the page is Board', () => {
    host.setPathname('/command-center/board')
    renderSidebar()
    expect(pageLinks()).toEqual(['Board'])
    expect(toggle('Hide Command Centre pages')).toHaveAttribute('aria-expanded', 'true')
  })

  it("at /activity, Command Centre's but no sub-entry's address, the item is the page and its group is open", () => {
    host.setPathname('/activity')
    renderSidebar()
    expect(pageLinks()).toEqual(['Command Centre'])
    expect(within(main()).getByRole('link', { name: 'Command Centre' })).toHaveAttribute('aria-current', 'page')
    expect(toggle('Hide Command Centre pages')).toHaveAttribute('aria-expanded', 'true')
  })

  it('at /chat leaves every group shut, their lists in the document and hidden', () => {
    host.setPathname('/chat')
    renderSidebar()
    for (const label of ['Command Centre', 'Agent Management', 'Knowledge Base']) {
      const button = toggle(`Show ${label} pages`)
      expect(button).toHaveAttribute('aria-expanded', 'false')
      expect(listOf(button)).toHaveAttribute('hidden')
    }
    expect(within(main()).queryByRole('link', { name: 'Roster' })).toBeNull()
    expect(within(main()).getByRole('link', { name: 'Roster', hidden: true })).toHaveAttribute('href', '/agents')
    expect(within(main()).getByRole('link', { name: 'Agent Management' })).not.toHaveTextContent('current section')
  })

  it('a toggle opens its group without navigating, and its aria-controls names the list', () => {
    host.setPathname('/chat')
    renderSidebar()
    const button = toggle('Show Agent Management pages')
    const list = listOf(button)
    fireEvent.click(button)
    expect(host.navigations()).toEqual([])
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAccessibleName('Hide Agent Management pages')
    expect(list).not.toHaveAttribute('hidden')
    expect(button.getAttribute('aria-controls')).toBe(list.id)
    expect(toggle('Show Knowledge Base pages')).toHaveAttribute('aria-expanded', 'false')
  })

  it("keeps a closed choice from /agents to /agents/org-chart, and drops it after going to /chat and back", () => {
    host.setPathname('/agents')
    renderSidebar()
    fireEvent.click(toggle('Hide Agent Management pages'))
    expect(toggle('Show Agent Management pages')).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/agents/org-chart'))
    expect(toggle('Show Agent Management pages')).toHaveAttribute('aria-expanded', 'false')
    act(() => host.setPathname('/chat'))
    act(() => host.setPathname('/agents'))
    expect(toggle('Hide Agent Management pages')).toHaveAttribute('aria-expanded', 'true')
    expect(within(main()).getByRole('link', { name: 'Roster' })).toHaveAttribute('aria-current', 'page')
  })

  it('draws an item without children as before: one link, no toggle', () => {
    host.setPathname('/marketplace')
    renderSidebar()
    expect(within(main()).getByRole('link', { name: 'Marketplace' })).toHaveAttribute('aria-current', 'page')
    expect(within(main()).getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Show Command Centre pages',
      'Show Agent Management pages',
      'Show Knowledge Base pages',
    ])
  })
})
