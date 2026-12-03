'use client'

import type { PlayNav } from './play-nav'
import styles from './play-sidebar.module.css'
import { type ActiveIds, useOpenChoices } from './play-sub-entries'
import { MAIN_NAV_LABEL, NavGroupList } from './sidebar-parts'

/**
 * Play 1.7.0 — the main nav, in its groups, as the sidebar and the phone menu both draw it. It holds the person's open
 * or closed choices for the groups with sub-entries (view state, not stored): kept while they move between an item's
 * own pages, dropped by the item the address moves to.
 */
export function MainNav({ nav, ids }: { readonly nav: PlayNav; readonly ids: ActiveIds }) {
  const [choices, setOpen] = useOpenChoices(ids.itemId)
  return (
    <nav aria-label={MAIN_NAV_LABEL} className={styles.navGroups}>
      {nav.groups.map((group) => (
        <NavGroupList key={group.id} group={group} ids={ids} choices={choices} onToggle={setOpen} />
      ))}
    </nav>
  )
}
