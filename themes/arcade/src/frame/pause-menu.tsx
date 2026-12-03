import { type KeyboardEvent, useId } from 'react'
import { useCoreNav, useHostPathname } from '@automatos/theme-sdk'

import { activeMenuIds, buildMenu, type MenuGroup } from './menu'
import { MENU_ITEM, MenuRow } from './menu-parts'
import { type ActiveIds, groupView } from './sub-entries'
import { useOpenChoices } from './use-open-choices'
import styles from './frame.module.css'
import ui from '../ui/ui.module.css'

/**
 * The desktop's pause menu (the design's left window): THEME, HOST PAGES and SYSTEM, each item a link with a ▶
 * cursor beside the page on screen, which is also its aria-current. An item with sub-entries (SDK 1.8.0) is a group:
 * its name links to the first sub-entry, a + / - toggle beside it opens and closes the list under it, the sub-entry on
 * screen takes the cursor and the item that holds it a bar and a hidden ", current section". The arrow keys move the
 * focus through the names, toggles and visible sub-entries, Home and End jump to the ends, and Tab leaves the menu as
 * it would any list of links. The phone's menu (phone-menu.tsx) lists the same groups.
 */

export const MENU_LABEL = 'Pause menu'

/** The rover's stops: every marked element that is not inside a closed (hidden) list. */
function stopsOf(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(`[${MENU_ITEM}]`)).filter((stop) => stop.closest('[hidden]') === null)
}

function moveFocus(event: KeyboardEvent<HTMLElement>): void {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return
  const items = stopsOf(event.currentTarget)
  if (items.length === 0) return
  const at = items.indexOf(document.activeElement as HTMLElement)
  const last = items.length - 1
  const next =
    event.key === 'Home' ? 0
      : event.key === 'End' ? last
        : (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
  items[next]?.focus()
  event.preventDefault()
}

export function MenuGroups({ groups, ids }: { readonly groups: readonly MenuGroup[]; readonly ids: ActiveIds }) {
  const base = useId()
  const [choices, setOpen] = useOpenChoices(ids.itemId)
  return (
    <>
      {groups.map((group) =>
        group.items.length === 0 ? null : (
          <div key={group.id} className={styles.menuGroup} role="group" aria-labelledby={`${base}-${group.id}`}>
            <p id={`${base}-${group.id}`} className={`${ui.label} ${styles.menuHead}`}>
              {group.label}
            </p>
            <ul className={styles.menuList}>
              {group.items.map((item) => (
                <li key={item.id}>
                  <MenuRow
                    item={item}
                    view={groupView(item, ids, choices)}
                    listId={`${base}-${group.id}-${item.id}-pages`}
                    onToggle={(open) => setOpen(item.id, open)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ),
      )}
    </>
  )
}

export function PauseMenu() {
  const nav = useCoreNav()
  const ids = activeMenuIds(useHostPathname(), nav)
  return (
    <nav className={`${ui.window} ${styles.menu}`} aria-label={MENU_LABEL} onKeyDown={moveFocus}>
      <MenuGroups groups={buildMenu(nav)} ids={ids} />
    </nav>
  )
}
