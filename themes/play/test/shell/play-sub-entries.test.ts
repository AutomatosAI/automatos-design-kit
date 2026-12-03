// Play 1.7.0 (theme SDK 1.8.0): the menu's sub-entries as pure data (play-sub-entries.ts): which page an item and its
// children are, whether a group is open, how the person's choices move, and the toggle's words. Made-up menu data.
import { describe, expect, it } from 'vitest'
import {
  CURRENT_SECTION_NOTE,
  NO_CHOICES,
  choicesOnItemChange,
  groupToggleName,
  groupView,
  withChoice,
} from '../../src/components/play/shell/play-sub-entries.ts'

const CHILDREN = [
  { id: 'things/first', label: 'First', href: '/things' },
  { id: 'things/second', label: 'Second', href: '/things/second' },
]
const GROUP = { id: 'things', href: '/things-own', children: CHILDREN }
const PLAIN = { id: 'plain', href: '/plain' }
const ELSEWHERE = { itemId: 'other', childId: null }

describe('groupView', () => {
  it('draws an item without children as before: its own href, no sub-entries, never open', () => {
    expect(groupView(PLAIN, { itemId: 'plain', childId: null }, NO_CHOICES)).toEqual({
      isPage: true,
      holdsPage: false,
      hasSubEntries: false,
      open: false,
      href: '/plain',
      subEntries: [],
    })
    expect(groupView(PLAIN, ELSEWHERE, withChoice(NO_CHOICES, 'plain', true)).open).toBe(false)
  })

  it('links the name to the first child, and is the page itself when active with no child', () => {
    const view = groupView(GROUP, { itemId: 'things', childId: null }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: true, holdsPage: false, hasSubEntries: true, open: true, href: '/things' })
    expect(view.subEntries.map((entry) => entry.isPage)).toEqual([false, false])
    // An id that names none of its sub-entries is no child matching: the item is still the page.
    expect(groupView(GROUP, { itemId: 'things', childId: 'things/nowhere' }, NO_CHOICES)).toMatchObject({ isPage: true, holdsPage: false })
  })

  it('holds the page when a child is the page: open by itself, the child the page, the item not', () => {
    const view = groupView(GROUP, { itemId: 'things', childId: 'things/second' }, NO_CHOICES)
    expect(view).toMatchObject({ isPage: false, holdsPage: true, open: true })
    expect(view.subEntries).toEqual([
      { id: 'things/first', label: 'First', href: '/things', isPage: false },
      { id: 'things/second', label: 'Second', href: '/things/second', isPage: true },
    ])
  })

  it('is shut and holds nothing when another item is active', () => {
    const view = groupView(GROUP, ELSEWHERE, NO_CHOICES)
    expect(view).toMatchObject({ isPage: false, holdsPage: false, open: false })
    expect(view.subEntries.some((entry) => entry.isPage)).toBe(false)
  })

  it("keeps the person's closed choice while the item is active", () => {
    const view = groupView(GROUP, { itemId: 'things', childId: 'things/first' }, withChoice(NO_CHOICES, 'things', false))
    expect(view.open).toBe(false)
    expect(view.holdsPage).toBe(true)
  })

  it("keeps the person's open choice on an item that is not active", () => {
    expect(groupView(GROUP, ELSEWHERE, withChoice(NO_CHOICES, 'things', true)).open).toBe(true)
  })

  it('reads a choice by own property: an id that is an Object.prototype name is safe', () => {
    const item = { id: 'constructor', href: '/c', children: CHILDREN }
    expect(groupView(item, ELSEWHERE, NO_CHOICES).open).toBe(false)
    expect(groupView(item, { itemId: 'constructor', childId: null }, NO_CHOICES).open).toBe(true)
    expect(groupView(item, ELSEWHERE, withChoice(NO_CHOICES, 'constructor', true)).open).toBe(true)
    expect(groupView({ ...item, id: 'toString' }, ELSEWHERE, NO_CHOICES).open).toBe(false)
  })
})

describe('the choices', () => {
  it('withChoice returns a new object and leaves the old one as it was', () => {
    const first = withChoice(NO_CHOICES, 'things', true)
    const second = withChoice(first, 'other', false)
    expect(first).toEqual({ things: true })
    expect(second).toEqual({ things: true, other: false })
    expect(second).not.toBe(first)
    expect(NO_CHOICES).toEqual({})
  })

  it('choicesOnItemChange drops only the choice of the item now active', () => {
    const choices = withChoice(withChoice(NO_CHOICES, 'things', false), 'other', true)
    expect(choicesOnItemChange(choices, 'things')).toEqual({ other: true })
    expect(choicesOnItemChange(choices, 'other')).toEqual({ things: false })
    expect(choicesOnItemChange(choices, 'unrelated')).toEqual(choices)
    expect(choicesOnItemChange(choices, null)).toEqual(choices)
    expect(choices).toEqual({ things: false, other: true })
  })

  it('choicesOnItemChange ignores an inherited name', () => {
    const choices = withChoice(NO_CHOICES, 'things', true)
    expect(choicesOnItemChange(choices, 'constructor')).toEqual({ things: true })
  })
})

describe('the toggle', () => {
  it('names what a press does: Show when shut, Hide when open', () => {
    expect(groupToggleName('Things', false)).toBe('Show Things pages')
    expect(groupToggleName('Things', true)).toBe('Hide Things pages')
  })

  it('has a hidden note for the item that holds the page', () => {
    expect(CURRENT_SECTION_NOTE).toBe('current section')
  })
})
