/**
 * What the menu draws for an item with sub-entries (theme SDK 1.8.0), as pure functions: which one is the page, which
 * groups are open, what the toggle is called. The same shape in each theme of the kit. The person's choices are view
 * state held by the menu (use-open-choices.ts), never stored.
 */

/** The person's own open or closed choices, by item id. An item not named follows the address. */
export type OpenChoices = Readonly<Record<string, boolean>>
export const NO_CHOICES: OpenChoices = Object.freeze({})

export interface ActiveIds {
  readonly itemId: string | null
  readonly childId: string | null
}

export interface SubEntryView {
  readonly id: string
  readonly label: string
  readonly href: string
  readonly isPage: boolean
}

export interface GroupView {
  /** The item itself is the page. */
  readonly isPage: boolean
  /** One of its children is the page. */
  readonly holdsPage: boolean
  readonly hasSubEntries: boolean
  /** Always false without children. */
  readonly open: boolean
  /** The first child's href, or the item's own without children. */
  readonly href: string
  readonly subEntries: readonly SubEntryView[]
}

/** The visually hidden words after the name of the item that holds the page. */
export const CURRENT_SECTION_NOTE = 'current section'

interface GroupItem {
  readonly id: string
  readonly href: string
  readonly children?: readonly { readonly id: string; readonly label: string; readonly href: string }[]
}

function choiceFor(choices: OpenChoices, itemId: string): boolean | undefined {
  return Object.prototype.hasOwnProperty.call(choices, itemId) ? choices[itemId] : undefined
}

export function groupView(item: GroupItem, ids: ActiveIds, choices: OpenChoices): GroupView {
  const children = item.children ?? []
  const active = ids.itemId === item.id
  const hasSubEntries = children.length > 0
  const subEntries = children.map((child) => ({
    id: child.id,
    label: child.label,
    href: child.href,
    isPage: active && ids.childId === child.id,
  }))
  // The item holds the page only when one of its own sub-entries is it: an id that names none leaves the item the page.
  const holdsPage = subEntries.some((entry) => entry.isPage)
  return {
    isPage: active && !holdsPage,
    holdsPage,
    hasSubEntries,
    open: hasSubEntries && (choiceFor(choices, item.id) ?? active),
    href: children[0]?.href ?? item.href,
    subEntries,
  }
}

export function withChoice(choices: OpenChoices, itemId: string, open: boolean): OpenChoices {
  return Object.freeze({ ...choices, [itemId]: open })
}

/** After the active item changed: the item now active follows the address again; every other choice is kept. */
export function choicesOnItemChange(choices: OpenChoices, activeItemId: string | null): OpenChoices {
  if (activeItemId === null || choiceFor(choices, activeItemId) === undefined) return choices
  return Object.freeze(Object.fromEntries(Object.entries(choices).filter(([id]) => id !== activeItemId)))
}

/** "Show <label> pages" / "Hide <label> pages". */
export function groupToggleName(label: string, open: boolean): string {
  return `${open ? 'Hide' : 'Show'} ${label} pages`
}
