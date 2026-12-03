// The sub-entries view model (theme SDK 1.8.0): what a menu item with children draws, from where the page is and the
// person's own open or closed choices. Pure functions; made-up items.
import { describe, expect, it } from 'vitest'
import {
  choicesOnItemChange,
  CURRENT_SECTION_NOTE,
  groupToggleName,
  groupView,
  NO_CHOICES,
  withChoice,
} from '../../src/frame/sub-entries.ts'

const PLAIN = { id: 'chat', href: '/chat' }
const GROUP = {
  id: 'agents',
  href: '/agents',
  children: [
    { id: 'agents/roster', label: 'Roster', href: '/agents' },
    { id: 'agents/skills', label: 'Skills', href: '/agents/skills' },
  ],
}

describe('groupView', () => {
  it('draws an item without children as before: its own href, never open, no sub-entries', () => {
    const view = groupView(PLAIN, { itemId: 'chat', childId: null }, NO_CHOICES)
    expect(view).toEqual({ isPage: true, holdsPage: false, hasSubEntries: false, open: false, href: '/chat', subEntries: [] })
  })

  it('stays shut without children even when a choice says open', () => {
    expect(groupView(PLAIN, { itemId: null, childId: null }, { chat: true }).open).toBe(false)
  })

  it('is the page, and open, when it is active with no child matching', () => {
    const view = groupView(GROUP, { itemId: 'agents', childId: null }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: true, holdsPage: false, hasSubEntries: true, open: true, href: '/agents' })
    expect(view.subEntries.map((sub) => sub.isPage)).toEqual([false, false])
    // An id that names none of its sub-entries is no child matching: the item is still the page.
    expect(groupView(GROUP, { itemId: 'agents', childId: 'agents/nowhere' }, NO_CHOICES)).toMatchObject({ isPage: true, holdsPage: false })
  })

  it('holds the page, opens by itself and links to its first child when a child is the page', () => {
    const view = groupView(GROUP, { itemId: 'agents', childId: 'agents/skills' }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: false, holdsPage: true, open: true, href: '/agents' })
    expect(view.subEntries).toEqual([
      { id: 'agents/roster', label: 'Roster', href: '/agents', isPage: false },
      { id: 'agents/skills', label: 'Skills', href: '/agents/skills', isPage: true },
    ])
  })

  it("links to the first child's href, not the item's own", () => {
    const moved = { ...GROUP, href: '/elsewhere' }
    expect(groupView(moved, { itemId: null, childId: null }, NO_CHOICES).href).toBe('/agents')
  })

  it('keeps a closed choice while the item is active', () => {
    const view = groupView(GROUP, { itemId: 'agents', childId: 'agents/roster' }, { agents: false })
    expect(view.open).toBe(false)
    expect(view.holdsPage).toBe(true)
  })

  it('opens an inactive item the person opened, and leaves an unchosen inactive one shut', () => {
    const away = { itemId: 'chat', childId: null }
    expect(groupView(GROUP, away, { agents: true }).open).toBe(true)
    expect(groupView(GROUP, away, NO_CHOICES).open).toBe(false)
    expect(groupView(GROUP, away, NO_CHOICES).subEntries.every((sub) => !sub.isPage)).toBe(true)
  })

  it('reads a choice by own property, so an item id that is an Object.prototype name is safe', () => {
    const odd = { ...GROUP, id: 'constructor' }
    expect(groupView(odd, { itemId: null, childId: null }, NO_CHOICES).open).toBe(false)
    expect(groupView(odd, { itemId: 'constructor', childId: null }, NO_CHOICES).open).toBe(true)
    expect(groupView(odd, { itemId: null, childId: null }, withChoice(NO_CHOICES, 'constructor', true)).open).toBe(true)
  })
})

describe('the choices', () => {
  it('withChoice returns a new object and leaves the old one as it was', () => {
    const next = withChoice(NO_CHOICES, 'agents', false)
    expect(next).toEqual({ agents: false })
    expect(next).not.toBe(NO_CHOICES)
    expect(NO_CHOICES).toEqual({})
  })

  it("drops only the now-active item's choice on an item change, and keeps the rest", () => {
    const choices = { agents: false, kb: true }
    expect(choicesOnItemChange(choices, 'agents')).toEqual({ kb: true })
    expect(choices).toEqual({ agents: false, kb: true })
  })

  it('returns the choices as they are when the active item has none, or there is no active item', () => {
    const choices = { kb: true }
    expect(choicesOnItemChange(choices, 'chat')).toBe(choices)
    expect(choicesOnItemChange(choices, null)).toBe(choices)
  })

  it('drops an Object.prototype-named item without touching the prototype', () => {
    expect(choicesOnItemChange({ constructor: true, kb: false }, 'constructor')).toEqual({ kb: false })
  })
})

describe('the words', () => {
  it('names what the toggle does: Show when shut, Hide when open', () => {
    expect(groupToggleName('Agent Management', false)).toBe('Show Agent Management pages')
    expect(groupToggleName('Agent Management', true)).toBe('Hide Agent Management pages')
  })

  it('says the current section', () => {
    expect(CURRENT_SECTION_NOTE).toBe('current section')
  })
})
