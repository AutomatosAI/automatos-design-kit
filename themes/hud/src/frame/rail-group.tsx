import { useId } from 'react'

import { HostLink } from '@automatos/theme-sdk'

import type { RailItem } from './rail-nav'
import styles from './side-rail.module.css'
import { type ActiveIds, CURRENT_SECTION_NOTE, groupToggleName, groupView, type OpenChoices } from './sub-entries'

/**
 * One item of the rail's (and the phone menu's) lists. An item without sub-entries is a link, as it always was. One with
 * sub-entries (SDK 1.8.0) is a group: its name is a link to its first sub-entry, beside it a toggle that opens and
 * closes the list under it and does nothing else, and the list, nested and a step quieter, which stays in the document
 * while shut (hidden) so the toggle's aria-controls always resolves. The sub-entry that is the page takes the marker an
 * item has (aria-current, the accent, the 2 px bar); the item that holds it takes the accent text alone and, for a
 * screen reader, ", current section" after its name.
 */

/** What the lists need to draw the page and the groups: where the page is, the person's choices, how to set one. */
export interface RailState {
  readonly ids: ActiveIds
  readonly choices: OpenChoices
  readonly setOpen: (itemId: string, open: boolean) => void
}

export function RailLink({ item, active }: { readonly item: RailItem; readonly active: boolean }) {
  return (
    <HostLink href={item.href} className={styles.link} aria-current={active ? 'page' : undefined}>
      <span>{item.label}</span>
      {item.external && (
        <span className={styles.external} aria-hidden="true">
          ↗
        </span>
      )}
    </HostLink>
  )
}

function RailGroupItem({ item, state }: { readonly item: RailItem; readonly state: RailState }) {
  const listId = `${useId()}-sub-${item.id}`
  const view = groupView(item, state.ids, state.choices)
  return (
    <>
      <div className={styles.row} data-holds={view.holdsPage ? 'true' : undefined}>
        <HostLink href={view.href} className={styles.link} aria-current={view.isPage ? 'page' : undefined}>
          <span>{item.label}</span>
          {view.holdsPage && <span className={styles.srOnly}>, {CURRENT_SECTION_NOTE}</span>}
        </HostLink>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={view.open}
          aria-controls={listId}
          aria-label={groupToggleName(item.label, view.open)}
          onClick={() => state.setOpen(item.id, !view.open)}
        >
          <span aria-hidden="true">{view.open ? '−' : '+'}</span>
        </button>
      </div>
      <ul id={listId} className={styles.sub} hidden={!view.open}>
        {view.subEntries.map((sub) => (
          <li key={sub.id}>
            <HostLink href={sub.href} className={styles.subLink} aria-current={sub.isPage ? 'page' : undefined}>
              <span>{sub.label}</span>
            </HostLink>
          </li>
        ))}
      </ul>
    </>
  )
}

export function RailItemView({ item, state }: { readonly item: RailItem; readonly state: RailState }) {
  if (item.children === undefined) return <RailLink item={item} active={item.id === state.ids.itemId} />
  return <RailGroupItem item={item} state={state} />
}
