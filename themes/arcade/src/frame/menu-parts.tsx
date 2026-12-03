import { HostLink } from '@automatos/theme-sdk'

import type { MenuItem } from './menu'
import { CURRENT_SECTION_NOTE, groupToggleName, type GroupView, type SubEntryView } from './sub-entries'
import styles from './frame.module.css'
import parts from './menu-parts.module.css'

/**
 * The pieces of one pause-menu row: a link with its ▶ cursor, and an item with sub-entries drawn as a group (its name
 * linking to the first sub-entry, a toggle beside it, the sub-entries in a list that stays in the document, hidden,
 * while closed). Every name, toggle and visible sub-entry carries the rover's attribute, so the arrow keys stop on it.
 */

export const MENU_ITEM = 'data-arcade-menu-item'

interface MenuLinkProps {
  readonly label: string
  readonly href: string
  /** The page on screen: aria-current and the ▶ cursor. */
  readonly current: boolean
  /** The item holds the page (a sub-entry is it): a quieter mark and a note for the ear. */
  readonly holds?: boolean
  readonly sub?: boolean
}

export function MenuLink({ label, href, current, holds = false, sub = false }: MenuLinkProps) {
  return (
    <HostLink
      href={href}
      className={[styles.menuItem, sub ? parts.subItem : '', holds ? parts.holds : ''].filter(Boolean).join(' ')}
      aria-current={current ? 'page' : undefined}
      data-arcade-menu-item=""
    >
      <span className={styles.cursor} aria-hidden="true">
        ▶
      </span>
      {label}
      {holds ? <span className={styles.hidden}>, {CURRENT_SECTION_NOTE}</span> : null}
    </HostLink>
  )
}

function SubEntries({ id, entries, open }: { readonly id: string; readonly entries: readonly SubEntryView[]; readonly open: boolean }) {
  return (
    <ul id={id} className={parts.subList} hidden={!open}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <MenuLink label={entry.label} href={entry.href} current={entry.isPage} sub />
        </li>
      ))}
    </ul>
  )
}

interface MenuRowProps {
  readonly item: MenuItem
  readonly view: GroupView
  /** Derived from the menu's and the item's ids, so no id repeats. */
  readonly listId: string
  readonly onToggle: (open: boolean) => void
}

/** One list entry: a plain link, or the group when the item has sub-entries. */
export function MenuRow({ item, view, listId, onToggle }: MenuRowProps) {
  if (!view.hasSubEntries) return <MenuLink label={item.label} href={item.href} current={view.isPage} />
  return (
    <>
      <div className={parts.row}>
        <MenuLink label={item.label} href={view.href} current={view.isPage} holds={view.holdsPage} />
        <button
          type="button"
          className={parts.toggle}
          aria-expanded={view.open}
          aria-controls={listId}
          aria-label={groupToggleName(item.label, view.open)}
          data-arcade-menu-item=""
          onClick={() => onToggle(!view.open)}
        >
          <span aria-hidden="true">{view.open ? '-' : '+'}</span>
        </button>
      </div>
      <SubEntries id={listId} entries={view.subEntries} open={view.open} />
    </>
  )
}
