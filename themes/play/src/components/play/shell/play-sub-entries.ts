/**
 * Play 1.7.0 (theme SDK 1.8.0) — the menu's sub-entries as pure data: which page a group's item and its children are,
 * whether the group is open, and the words of its toggle. The menu components (sub-entry-group.tsx, main-nav.tsx) only
 * draw what these return. The person's open or closed choices are view state held by the menu (useOpenChoices); they
 * are never stored.
 */
import { useCallback, useState } from 'react'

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

/** Read a choice by own property only: an id such as `constructor` must not find Object.prototype's. */
function choiceFor(choices: OpenChoices, itemId: string): boolean | undefined {
  return Object.prototype.hasOwnProperty.call(choices, itemId) ? choices[itemId] : undefined
}

export function groupView(
  item: { readonly id: string; readonly href: string; readonly children?: readonly { readonly id: string; readonly label: string; readonly href: string }[] },
  ids: ActiveIds,
  choices: OpenChoices,
): GroupView {
  const children = item.children ?? []
  const hasSubEntries = children.length > 0
  const active = ids.itemId === item.id
  const chosen = choiceFor(choices, item.id)
  const subEntries = children.map((child) => ({ id: child.id, label: child.label, href: child.href, isPage: active && ids.childId === child.id }))
  // The item holds the page only when one of its own sub-entries is it: an id that names none leaves the item the page.
  const holdsPage = subEntries.some((entry) => entry.isPage)
  return {
    isPage: active && !holdsPage,
    holdsPage,
    hasSubEntries,
    open: hasSubEntries && (chosen ?? active),
    href: hasSubEntries ? children[0].href : item.href,
    subEntries,
  }
}

/** The choices with one item's choice set; a new object. */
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

export const CURRENT_SECTION_NOTE = 'current section'

interface ChoiceState {
  readonly seen: string | null
  readonly choices: OpenChoices
}

/**
 * The menu's choices and the way to set one. When the active item differs from the one last seen, the item now active
 * drops its choice while rendering (React's pattern for state that follows a prop), so the first paint at the new
 * address already shows its group open.
 */
export function useOpenChoices(activeItemId: string | null): readonly [OpenChoices, (itemId: string, open: boolean) => void] {
  const [state, setState] = useState<ChoiceState>({ seen: activeItemId, choices: NO_CHOICES })
  let current = state
  if (state.seen !== activeItemId) {
    current = { seen: activeItemId, choices: choicesOnItemChange(state.choices, activeItemId) }
    setState(current)
  }
  const setOpen = useCallback((itemId: string, open: boolean): void => {
    setState((previous) => ({ ...previous, choices: withChoice(previous.choices, itemId, open) }))
  }, [])
  return [current.choices, setOpen]
}
