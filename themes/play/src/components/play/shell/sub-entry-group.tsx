'use client'

import { HostLink } from '@automatos/theme-sdk'

import type { PlayNavItem } from './play-nav'
import styles from './play-sidebar.module.css'
import { CURRENT_SECTION_NOTE, type GroupView, groupToggleName } from './play-sub-entries'

/**
 * Play 1.7.0 (theme SDK 1.8.0) — a menu item with sub-entries, in Play's own link style: its name (a link to the first
 * sub-entry), a toggle beside it that opens and closes the list and does nothing else, and the list under it, nested
 * and a step quieter. The list stays in the document with `hidden` while shut, so the toggle's aria-controls always
 * names it. The sidebar and the phone menu both draw it through NavGroupList (sidebar-parts.tsx).
 */

/** The id of an item's sub-entry list, from the item's id. */
export function subEntryListId(itemId: string): string {
  return `play-nav-${itemId}-pages`
}

export interface SubEntryGroupProps {
  readonly item: PlayNavItem
  readonly view: GroupView
  readonly onToggle: (itemId: string, open: boolean) => void
}

export function SubEntryGroup({ item, view, onToggle }: SubEntryGroupProps) {
  const listId = subEntryListId(item.id)
  const nameClass = view.holdsPage ? `${styles.navLink} ${styles.navLinkHolds}` : styles.navLink
  return (
    <>
      <div className={styles.groupRow}>
        <HostLink href={view.href} className={nameClass} aria-current={view.isPage ? 'page' : undefined}>
          {item.label}
          {view.holdsPage ? <span className={styles.srOnly}>, {CURRENT_SECTION_NOTE}</span> : null}
        </HostLink>
        <button
          type="button"
          className={styles.groupToggle}
          aria-expanded={view.open}
          aria-controls={listId}
          aria-label={groupToggleName(item.label, view.open)}
          onClick={() => onToggle(item.id, !view.open)}
        >
          <span className={styles.groupChevron} aria-hidden="true" />
        </button>
      </div>
      <ul id={listId} className={`${styles.list} ${styles.subList}`} hidden={!view.open}>
        {view.subEntries.map((entry) => (
          <li key={entry.id}>
            <HostLink href={entry.href} className={`${styles.navLink} ${styles.subLink}`} aria-current={entry.isPage ? 'page' : undefined}>
              {entry.label}
            </HostLink>
          </li>
        ))}
      </ul>
    </>
  )
}
