import { HostLink } from '@automatos/theme-sdk'

import type { MenuItem } from './menu'
import { CURRENT_SECTION_NOTE } from './sub-entries'
import styles from './frame.module.css'
import ui from '../ui/ui.module.css'

export const MENU_ITEM = 'data-candy-menu-item'

interface MenuLinkProps {
  readonly item: MenuItem
  /** The page on screen: the accent fill and aria-current. */
  readonly current: boolean
  /** The item holds the page (one of its sub-entries is it): accent text, and a hidden note for a screen reader. */
  readonly holds?: boolean
  /** Where the name goes when not the item's own href (a group's first sub-entry). */
  readonly href?: string
}

/** One row of the menu: a pill with a round dot in its card colour and the item's name. */
export function MenuLink({ item, current, holds = false, href }: MenuLinkProps) {
  return (
    <HostLink
      href={href ?? item.href}
      className={styles.item}
      aria-current={current ? 'page' : undefined}
      data-holds={holds ? '' : undefined}
      data-candy-menu-item=""
    >
      <span className={styles.itemDot} data-set={item.set} aria-hidden="true">
        <span className={styles.itemDotInner} />
      </span>
      <span className={styles.itemLabel}>{item.label}</span>
      {holds && <span className={ui.srOnly}>{`, ${CURRENT_SECTION_NOTE}`}</span>}
    </HostLink>
  )
}
