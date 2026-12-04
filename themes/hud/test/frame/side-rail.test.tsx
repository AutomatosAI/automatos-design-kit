// HUD's side rail: the core nav (the SDK's useCoreNav: the Studio menu after its edition, role and plan filters) in
// its groups and order with HUD's Conversations after Chat, the current page marked by aria-current as well as by
// colour, RECENT's latest conversations under the nav, Docs and Settings at the foot, and every link the SDK's
// HostLink. buildRailNav is pure; the rail is drawn on the kit's harness. Every chat is made up.
import type { CoreNav } from '@automatos/theme-sdk'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { host } from '@automatos/theme-harness/host'
import { buildRailNav, CONVERSATIONS_ITEM, resolveRailActiveId } from '../../src/frame/rail-nav.ts'
import { HudChatPage } from '../../src/chat/hud-chat.tsx'
import { RECENT_LABEL, RECENT_SHOWN, SideRail } from '../../src/frame/side-rail.tsx'

const NAV: CoreNav = {
  primary: [
    { id: 'chat', label: 'Chat', description: null, href: '/chat', group: 'OPERATIONS', external: false },
    { id: 'agents', label: 'Agents', description: null, href: '/agents', group: 'WORKFORCE', external: false },
    { id: 'deliv', label: 'Deliverables', description: null, href: '/deliverables', group: 'OPERATIONS', external: false },
    { id: 'loose', label: 'Loose', description: null, href: '/loose', group: null, external: false },
  ],
  footer: [{ id: 'docs', label: 'Docs', description: null, href: 'https://docs.example.com', group: null, external: true }],
}

beforeEach(() => {
  host.reset()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
})

describe('buildRailNav', () => {
  it("keeps the menu's groups in its own order, each item under its group, HUD's Conversations after Chat, and the rest at the foot", () => {
    const nav = buildRailNav(NAV)
    expect(nav.groups.map((group) => [group.label, group.items.map((item) => item.id)])).toEqual([
      ['OPERATIONS', ['chat', 'conversations', 'deliv']],
      ['WORKFORCE', ['agents']],
    ])
    expect(nav.footer.map((item) => item.id)).toEqual(['loose', 'docs'])
  })

  it('names Conversations at its theme route, and resolves that route to it', () => {
    expect(CONVERSATIONS_ITEM).toEqual({ id: 'conversations', label: 'Conversations', href: '/x/conversations', external: false })
    expect(resolveRailActiveId('/x/conversations')).toBe('conversations')
    expect(resolveRailActiveId('/chat')).toBe('chat')
  })
})

describe('the rail', () => {
  it("draws every core page in its group, and HUD's Conversations after Chat, under the Main nav", () => {
    host.setCoreNav(NAV)
    render(<SideRail />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const operations = within(nav).getByRole('group', { name: 'OPERATIONS' })
    expect(within(operations).getAllByRole('link').map((link) => link.textContent)).toEqual(['Chat', 'Conversations', 'Deliverables'])
    expect(within(operations).getByRole('link', { name: 'Conversations' })).toHaveAttribute('href', '/x/conversations')
    expect(within(nav).getByRole('group', { name: 'WORKFORCE' })).toBeInTheDocument()
  })

  it('marks Conversations current on its page', () => {
    host.setPathname('/x/conversations')
    render(<SideRail />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const current = within(nav).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual(['Conversations'])
  })

  it('marks the current page with aria-current, and only it', () => {
    host.setPathname('/deliverables')
    render(<SideRail />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const current = within(nav).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual(['Deliverables'])
  })

  it('moves the host router on a plain click, and opens Docs in a new tab', () => {
    host.setCoreNav(NAV)
    render(<SideRail />)
    fireEvent.click(screen.getByRole('link', { name: 'Agents' }))
    expect(host.navigations()).toEqual([{ method: 'push', href: '/agents' }])
    const docs = within(screen.getByRole('list', { name: 'More' })).getByRole('link', { name: 'Docs' })
    expect(docs).toHaveAttribute('target', '_blank')
  })

  it("follows the host's filters: the hosted edition's admin pages only for an admin", () => {
    host.setEdition('saas')
    host.setRole({ systemRole: 'user', isAdmin: false })
    render(<SideRail />)
    expect(screen.getByRole('link', { name: 'Team Management' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Workspace Admin' })).toBeNull()
  })
})

describe('RECENT', () => {
  const UPDATED = '2026-10-14T09:00:00+00:00'
  const chats = Array.from({ length: RECENT_SHOWN + 2 }, (_, index) => ({
    id: `c${index + 1}`, title: index === 1 ? '  ' : `Chat number ${index + 1}`, updatedAt: UPDATED, preview: null,
  }))
  const recent = () => within(screen.getByRole('group', { name: RECENT_LABEL }))

  it('lists the latest conversations under the nav, each opening in the chat, an untitled one as New chat', async () => {
    host.setConversations(chats)
    render(<SideRail />)
    await waitFor(() => expect(recent().getAllByRole('link')).toHaveLength(RECENT_SHOWN))
    expect(host.conversationsAsked()).toContainEqual({ limit: RECENT_SHOWN })
    const links = recent().getAllByRole('link')
    expect(links[0]).toHaveTextContent('Chat number 1')
    expect(links[0]).toHaveAttribute('href', '/chat?chatId=c1')
    expect(links[1]).toHaveTextContent('New chat')
  })

  it('marks the conversation the chat shows', async () => {
    host.setConversations(chats)
    host.setPathname('/chat')
    host.setSearchParams('chatId=c3')
    render(<><SideRail /><HudChatPage /></>)
    await waitFor(() => expect(recent().getByRole('link', { name: 'Chat number 3' })).toHaveAttribute('aria-current', 'page'))
    expect(recent().getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))).toHaveLength(1)
  })

  it('is not drawn until there is a conversation', async () => {
    render(<SideRail />)
    await waitFor(() => expect(host.conversationsAsked().length).toBeGreaterThan(0))
    expect(screen.queryByRole('group', { name: RECENT_LABEL })).toBeNull()
  })
})

describe('the rail: sub-entries (theme SDK 1.8.0)', () => {
  const CMD = 'Command Centre'
  const AGENTS = 'Agent Management'
  const KB = 'Knowledge Base'
  const name = (label: string): HTMLElement => screen.getByRole('link', { name: new RegExp(`^${label}`) })
  const toggle = (label: string, open: boolean): HTMLElement =>
    screen.getByRole('button', { name: `${open ? 'Hide' : 'Show'} ${label} pages` })
  const listOf = (button: HTMLElement): HTMLElement | null => document.getElementById(button.getAttribute('aria-controls') ?? '')
  const at = (path: string): void => {
    act(() => host.setPathname(path))
  }

  it("draws the item open on its page: its name links to its first child, the page is Roster, the item only holds it", () => {
    host.setPathname('/agents')
    render(<SideRail />)
    expect(name(AGENTS)).toHaveAttribute('href', '/agents')
    expect(name(AGENTS)).not.toHaveAttribute('aria-current')
    expect(name(AGENTS)).toHaveAccessibleName('Agent Management, current section')
    expect(screen.getByRole('link', { name: 'Roster' })).toHaveAttribute('aria-current', 'page')
    const button = toggle(AGENTS, true)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(listOf(button)).not.toHaveAttribute('hidden')
    expect(within(listOf(button) as HTMLElement).getAllByRole('link').map((link) => link.textContent)).toEqual(['Roster', 'Org Chart', 'Skills'])
  })

  it('marks Skills as the page at /agents/skills, and only it', () => {
    host.setPathname('/agents/skills')
    render(<SideRail />)
    const current = within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual(['Skills'])
  })

  it('has Knowledge Base hold the page and Memory be the page at /documents/memory', () => {
    host.setPathname('/documents/memory')
    render(<SideRail />)
    expect(name(KB)).toHaveAttribute('href', '/documents')
    expect(name(KB)).not.toHaveAttribute('aria-current')
    expect(name(KB)).toHaveAccessibleName('Knowledge Base, current section')
    expect(screen.getByRole('link', { name: 'Memory' })).toHaveAttribute('aria-current', 'page')
  })

  it('has Command Centre hold the page and Summary be the page at /command-center (PRD-292)', () => {
    host.setPathname('/command-center')
    render(<SideRail />)
    expect(name(CMD)).toHaveAttribute('href', '/command-center')
    expect(name(CMD)).not.toHaveAttribute('aria-current')
    expect(name(CMD)).toHaveAccessibleName('Command Centre, current section')
    expect(screen.getByRole('link', { name: 'Summary' })).toHaveAttribute('aria-current', 'page')
    expect(within(listOf(toggle(CMD, true)) as HTMLElement).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Summary', 'Board', 'Calendar', 'Activity', 'Watchlist', 'Questions', 'Governance',
    ])
  })

  it("marks Questions as the page at /command-center/questions, and the item itself at /activity, which is no child's", () => {
    host.setPathname('/command-center/questions')
    render(<SideRail />)
    const current = (): (string | null)[] =>
      within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)
    expect(current()).toEqual(['Questions'])
    at('/activity')
    expect(current()).toEqual(['Command Centre'])
    expect(toggle(CMD, true)).toHaveAttribute('aria-expanded', 'true')
  })

  it('shuts every group at /chat, their lists still in the document and hidden', () => {
    host.setPathname('/chat')
    render(<SideRail />)
    for (const label of [CMD, AGENTS, KB]) {
      const button = toggle(label, false)
      expect(button).toHaveAttribute('aria-expanded', 'false')
      expect(button).toHaveAttribute('type', 'button')
      expect(listOf(button)).toHaveAttribute('hidden')
    }
    expect(screen.queryByRole('link', { name: 'Roster' })).toBeNull()
  })

  it('opens a group on its toggle without navigating, the toggle naming the list it controls, and shuts it again', () => {
    host.setPathname('/chat')
    render(<SideRail />)
    fireEvent.click(toggle(AGENTS, false))
    expect(host.navigations()).toEqual([])
    const button = toggle(AGENTS, true)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(listOf(button)).not.toHaveAttribute('hidden')
    expect(screen.getByRole('link', { name: 'Org Chart' })).toBeInTheDocument()
    expect(toggle(KB, false)).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(button)
    expect(listOf(toggle(AGENTS, false))).toHaveAttribute('hidden')
  })

  it("holds a closed choice between the item's own pages, and drops it after going to /chat and back", () => {
    host.setPathname('/agents')
    render(<SideRail />)
    fireEvent.click(toggle(AGENTS, true))
    expect(toggle(AGENTS, false)).toHaveAttribute('aria-expanded', 'false')
    at('/agents/org-chart')
    expect(toggle(AGENTS, false)).toHaveAttribute('aria-expanded', 'false')
    at('/chat')
    at('/agents')
    expect(toggle(AGENTS, true)).toHaveAttribute('aria-expanded', 'true')
  })

  it("opening one group leaves another open: Knowledge Base's own page keeps it open as Agent Management opens", () => {
    host.setPathname('/documents')
    render(<SideRail />)
    fireEvent.click(toggle(AGENTS, false))
    expect(toggle(AGENTS, true)).toHaveAttribute('aria-expanded', 'true')
    expect(toggle(KB, true)).toHaveAttribute('aria-expanded', 'true')
  })

  it('puts the groups inside the inert rail while it is hidden', () => {
    host.setPathname('/agents')
    render(<SideRail hidden />)
    const buttons = Array.from(document.querySelectorAll<HTMLElement>('button[aria-controls]'))
    // Command Centre, Agent Management and Knowledge Base: the three items with sub-entries in core's menu.
    expect(buttons).toHaveLength(3)
    for (const button of buttons) {
      expect(button.closest('aside')).toHaveAttribute('inert')
      expect(listOf(button)?.closest('[inert]')).not.toBeNull()
    }
  })

  it('draws an item without children as before: one link to its own address, no toggle', () => {
    host.setPathname('/marketplace')
    render(<SideRail />)
    expect(screen.getByRole('link', { name: 'Marketplace' })).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('button', { name: /Marketplace/ })).toBeNull()
  })
})
