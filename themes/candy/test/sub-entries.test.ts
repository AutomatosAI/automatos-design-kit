// @vitest-environment node
// The menu's sub-entry view model (src/frame/sub-entries.ts): which item and sub-entry is the page, which groups are
// open, and what the toggle is called. Made-up menu data.
import { describe, expect, it } from 'vitest'

import {
  CURRENT_SECTION_NOTE,
  choicesOnItemChange,
  groupToggleName,
  groupView,
  NO_CHOICES,
  withChoice,
} from '../src/frame/sub-entries.ts'

const GROUP = {
  id: 'kb',
  href: '/documents',
  children: [
    { id: 'kb/documents', label: 'Documents', href: '/documents' },
    { id: 'kb/memory', label: 'Memory', href: '/documents/memory' },
  ],
}
const PLAIN = { id: 'tools', href: '/tools' }
const NOWHERE = { itemId: null, childId: null }

describe('groupView', () => {
  it('draws an item without children as before: never open, its own href, no sub-entries', () => {
    const page = groupView(PLAIN, { itemId: 'tools', childId: null }, NO_CHOICES)
    expect(page).toEqual({ isPage: true, holdsPage: false, hasSubEntries: false, open: false, href: '/tools', subEntries: [] })
    expect(groupView(PLAIN, NOWHERE, withChoice(NO_CHOICES, 'tools', true)).open).toBe(false)
  })

  it('makes an active item with no active child the page, open by itself, its name going to the first child', () => {
    const view = groupView(GROUP, { itemId: 'kb', childId: null }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: true, holdsPage: false, hasSubEntries: true, open: true, href: '/documents' })
    expect(view.subEntries.map((entry) => entry.isPage)).toEqual([false, false])
    // An id that names none of its sub-entries is no child matching: the item is still the page.
    expect(groupView(GROUP, { itemId: 'kb', childId: 'kb/nowhere' }, NO_CHOICES)).toMatchObject({ isPage: true, holdsPage: false })
  })

  it('has an active item with an active child hold the page, open by itself, with the child as the page', () => {
    const view = groupView(GROUP, { itemId: 'kb', childId: 'kb/memory' }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: false, holdsPage: true, open: true })
    expect(view.subEntries).toEqual([
      { id: 'kb/documents', label: 'Documents', href: '/documents', isPage: false },
      { id: 'kb/memory', label: 'Memory', href: '/documents/memory', isPage: true },
    ])
  })

  it('is closed on another page, and open by itself on none of its own', () => {
    expect(groupView(GROUP, { itemId: 'tools', childId: null }, NO_CHOICES)).toMatchObject({ isPage: false, holdsPage: false, open: false })
    expect(groupView(GROUP, { itemId: 'tools', childId: 'kb/memory' }, NO_CHOICES).subEntries.every((entry) => !entry.isPage)).toBe(true)
  })

  it('lets a closed choice win while the item is active', () => {
    const view = groupView(GROUP, { itemId: 'kb', childId: 'kb/memory' }, withChoice(NO_CHOICES, 'kb', false))
    expect(view.open).toBe(false)
    expect(view.holdsPage).toBe(true)
  })

  it('lets an open choice open an item that is not active', () => {
    expect(groupView(GROUP, { itemId: 'tools', childId: null }, withChoice(NO_CHOICES, 'kb', true)).open).toBe(true)
  })

  it('reads an item id that is an Object.prototype name as no choice', () => {
    const odd = { id: 'constructor', href: '/x', children: [{ id: 'constructor/a', label: 'A', href: '/x/a' }] }
    expect(groupView(odd, NOWHERE, NO_CHOICES).open).toBe(false)
    expect(groupView(odd, { itemId: 'constructor', childId: null }, NO_CHOICES).open).toBe(true)
    expect(groupView(odd, NOWHERE, withChoice(NO_CHOICES, 'constructor', true)).open).toBe(true)
    expect(choicesOnItemChange(NO_CHOICES, 'toString')).toBe(NO_CHOICES)
  })
})

describe('the choices', () => {
  it('withChoice returns a new object and leaves the old one as it was', () => {
    const one = withChoice(NO_CHOICES, 'kb', false)
    const two = withChoice(one, 'agents', true)
    expect(one).not.toBe(NO_CHOICES)
    expect(NO_CHOICES).toEqual({})
    expect(one).toEqual({ kb: false })
    expect(two).toEqual({ kb: false, agents: true })
    expect(withChoice(two, 'kb', true)).toEqual({ kb: true, agents: true })
  })

  it('choicesOnItemChange drops only the now-active item, and keeps every other choice', () => {
    const held = { kb: false, agents: true }
    expect(choicesOnItemChange(held, 'kb')).toEqual({ agents: true })
    expect(choicesOnItemChange(held, 'tools')).toEqual(held)
    expect(choicesOnItemChange(held, null)).toEqual(held)
    expect(held).toEqual({ kb: false, agents: true })
  })
})

describe('the toggle and the note', () => {
  it('says what pressing does', () => {
    expect(groupToggleName('Knowledge Base', false)).toBe('Show Knowledge Base pages')
    expect(groupToggleName('Knowledge Base', true)).toBe('Hide Knowledge Base pages')
    expect(CURRENT_SECTION_NOTE).toBe('current section')
  })
})
