import { HostLink } from '@automatos/theme-sdk'

import type { MenuItem } from './menu'
import { MenuLink } from './menu-link'
import { groupToggleName, groupView, type ActiveIds, type OpenChoices } from './sub-entries'
import styles from './sub-entries.module.css'

/**
 * A host item with sub-entries (SDK 1.8.0), drawn in Candy's own menu look. The name is a pill like any item's and
 * links to the first sub-entry; the round toggle beside it (a + or a −, as More's is) opens and closes the list and
 * does nothing else. The sub-entries are a list in the document even when closed (hidden), indented, a step quieter
 * than an item; the page's own sub-entry is filled with the accent and carries aria-current, and the item that holds
 * it wears accent text and a hidden ", current section".
 */

interface GroupProps {
  readonly item: MenuItem
  readonly ids: ActiveIds
  readonly choices: OpenChoices
  /** Unique per menu instance; the list's id is derived from it and the item's id. */
  readonly idPrefix: string
  readonly onToggle: (itemId: string, open: boolean) => void
}

export function SubEntryGroup({ item, ids, choices, idPrefix, onToggle }: GroupProps) {
  const view = groupView(item, ids, choices)
  const listId = `${idPrefix}-${item.id}-pages`
  return (
    <>
      <div className={styles.row}>
        <div className={styles.name}>
          <MenuLink item={item} current={view.isPage} holds={view.holdsPage} href={view.href} />
        </div>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={view.open}
          aria-controls={listId}
          aria-label={groupToggleName(item.label, view.open)}
          data-candy-menu-item=""
          onClick={() => onToggle(item.id, !view.open)}
        >
          <span className={styles.glyph} aria-hidden="true">
            {view.open ? '−' : '+'}
          </span>
        </button>
      </div>
      <ul id={listId} className={styles.list} hidden={!view.open}>
        {view.subEntries.map((entry) => (
          <li key={entry.id}>
            <HostLink
              href={entry.href}
              className={styles.sub}
              aria-current={entry.isPage ? 'page' : undefined}
              data-candy-menu-item=""
            >
              {entry.label}
            </HostLink>
          </li>
        ))}
      </ul>
    </>
  )
}
