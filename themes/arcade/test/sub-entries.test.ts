// The menu's sub-entries as a view model (Arcade 1.3.0, SDK 1.8.0): what an item with children draws, from the page on
// screen and the person's own open or closed choices. Made-up items.
import { describe, expect, it } from 'vitest'

import {
  choicesOnItemChange,
  groupToggleName,
  groupView,
  NO_CHOICES,
  type OpenChoices,
  withChoice,
} from '../src/frame/sub-entries.ts'

const PLAIN = { id: 'tools', href: '/tools' }
const GROUP = {
  id: 'agents',
  href: '/agents',
  children: [
    { id: 'agents/roster', label: 'Roster', href: '/agents' },
    { id: 'agents/org-chart', label: 'Org Chart', href: '/agents/org-chart' },
  ],
}
const NOWHERE = { itemId: null, childId: null }

describe('groupView', () => {
  it('draws an item without children as before: its own href, never open, the page when it is active', () => {
    const away = groupView(PLAIN, NOWHERE, NO_CHOICES)
    expect(away).toEqual({ isPage: false, holdsPage: false, hasSubEntries: false, open: false, href: '/tools', subEntries: [] })
    expect(groupView(PLAIN, { itemId: 'tools', childId: null }, NO_CHOICES).isPage).toBe(true)
    expect(groupView(PLAIN, { itemId: 'tools', childId: null }, { tools: true }).open).toBe(false)
  })

  it("links a group's name to its first child and leaves it closed when it is not the page", () => {
    const view = groupView(GROUP, NOWHERE, NO_CHOICES)
    expect(view.href).toBe('/agents')
    expect(view.hasSubEntries).toBe(true)
    expect(view.open).toBe(false)
    expect(view.subEntries.map((entry) => entry.isPage)).toEqual([false, false])
  })

  it('draws an active item with no active child as the page, open by itself', () => {
    const view = groupView(GROUP, { itemId: 'agents', childId: null }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: true, holdsPage: false, open: true })
    // An id that names none of its sub-entries is no child matching: the item is still the page.
    expect(groupView(GROUP, { itemId: 'agents', childId: 'agents/nowhere' }, NO_CHOICES)).toMatchObject({ isPage: true, holdsPage: false })
  })

  it('draws an active item with an active child as holding the page: open by itself, the child the page', () => {
    const view = groupView(GROUP, { itemId: 'agents', childId: 'agents/org-chart' }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: false, holdsPage: true, open: true })
    expect(view.subEntries.map((entry) => entry.isPage)).toEqual([false, true])
    expect(view.subEntries[1]).toEqual({ id: 'agents/org-chart', label: 'Org Chart', href: '/agents/org-chart', isPage: true })
  })

  it('keeps a closed choice while the item is active, and an open choice on an item that is not', () => {
    const active = { itemId: 'agents', childId: 'agents/roster' }
    expect(groupView(GROUP, active, { agents: false }).open).toBe(false)
    expect(groupView(GROUP, NOWHERE, { agents: true }).open).toBe(true)
  })

  it('reads a choice by own key, so an item id that is an Object.prototype name is safe', () => {
    const item = { ...GROUP, id: 'constructor' }
    expect(groupView(item, NOWHERE, NO_CHOICES).open).toBe(false)
    expect(groupView(item, { itemId: 'constructor', childId: null }, NO_CHOICES).open).toBe(true)
    expect(groupView(item, NOWHERE, withChoice(NO_CHOICES, 'constructor', true)).open).toBe(true)
  })
})

describe('the open choices', () => {
  it('withChoice returns a new object and leaves the old one as it was', () => {
    const before: OpenChoices = { kb: true }
    const after = withChoice(before, 'agents', false)
    expect(after).toEqual({ kb: true, agents: false })
    expect(after).not.toBe(before)
    expect(before).toEqual({ kb: true })
    expect(NO_CHOICES).toEqual({})
  })

  it("drops only the now-active item's choice when the active item changes", () => {
    const choices: OpenChoices = { agents: false, kb: true }
    expect(choicesOnItemChange(choices, 'agents')).toEqual({ kb: true })
    expect(choices).toEqual({ agents: false, kb: true })
    expect(choicesOnItemChange(choices, 'tools')).toBe(choices)
    expect(choicesOnItemChange(choices, null)).toBe(choices)
  })
})

describe('groupToggleName', () => {
  it('says what pressing does', () => {
    expect(groupToggleName('Agent Management', false)).toBe('Show Agent Management pages')
    expect(groupToggleName('Agent Management', true)).toBe('Hide Agent Management pages')
  })
})
