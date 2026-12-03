import { type KeyboardEvent, useId, useState } from 'react'

import type { Menu, MenuItem } from './menu'
import { MENU_ITEM, MenuLink } from './menu-link'
import { SubEntryGroup } from './sub-entry-group'
import type { ActiveIds, OpenChoices } from './sub-entries'
import { useOpenChoices } from './use-open-choices'
import styles from './frame.module.css'

/**
 * The menu's links (the sidebar's and the phone's): each a pill with a round dot in its card colour, the page on
 * screen filled with the accent and marked aria-current. More opens the rest of the host's pages in place; it opens
 * by itself when the page on screen is one of them. A host item with sub-entries is a group (sub-entry-group.tsx),
 * wherever it stands, More included. The arrow keys move the focus through the links and toggles that can be reached
 * (not those inside a hidden fold), Home and End jump to the ends.
 */

export const MORE_LABEL = 'More'

export function moveFocus(event: KeyboardEvent<HTMLElement>): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(`[${MENU_ITEM}]`)).filter(
    (stop) => stop.closest('[hidden]') === null,
  )
  if (items.length === 0) return
  const at = items.indexOf(document.activeElement as HTMLElement)
  const last = items.length - 1
  const step = event.key === 'ArrowDown' ? 1 : -1
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : (at + step + items.length) % items.length
  items[next]?.focus()
  event.preventDefault()
}

interface ItemsProps {
  readonly items: readonly MenuItem[]
  readonly ids: ActiveIds
  readonly choices: OpenChoices
  readonly idPrefix: string
  readonly onToggle: (itemId: string, open: boolean) => void
}

function Items({ items, ids, choices, idPrefix, onToggle }: ItemsProps) {
  return (
    <ul className={styles.items}>
      {items.map((entry) => (
        <li key={entry.id}>
          {entry.children !== undefined && entry.children.length > 0 ? (
            <SubEntryGroup item={entry} ids={ids} choices={choices} idPrefix={idPrefix} onToggle={onToggle} />
          ) : (
            <MenuLink item={entry} current={entry.id === ids.itemId} />
          )}
        </li>
      ))}
    </ul>
  )
}

export function MenuList({ menu, ids }: { readonly menu: Menu; readonly ids: ActiveIds }) {
  const moreId = useId()
  const [choices, setOpen] = useOpenChoices(ids.itemId)
  const onMore = menu.more.some((entry) => entry.id === ids.itemId)
  const [open, setMoreOpen] = useState(onMore)
  const shown = open || onMore
  const parts = { ids, choices, idPrefix: moreId, onToggle: setOpen }
  return (
    <div className={styles.menu} onKeyDown={moveFocus}>
      <Items items={menu.main} {...parts} />
      {menu.more.length > 0 && (
        <>
          <button type="button" className={styles.more} aria-expanded={shown} aria-controls={moreId} onClick={() => setMoreOpen(!shown)}>
            <span className={styles.moreGlyph} aria-hidden="true">
              {shown ? '−' : '+'}
            </span>
            {MORE_LABEL}
          </button>
          <div id={moreId} hidden={!shown}>
            <Items items={menu.more} {...parts} />
          </div>
        </>
      )}
      <Items items={[menu.look]} {...parts} />
    </div>
  )
}
