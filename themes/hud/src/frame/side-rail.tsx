import { useId, useMemo } from 'react'

import { CHAT_HREF, chatHref, HostLink, useCoreNav, useHostPathname, useRecentChats } from '@automatos/theme-sdk'

import { conversationTitle } from '../conversations/conversations'
import { AutoDock } from './auto-dock'
import { RailItemView, type RailState } from './rail-group'
import { buildRailNav, resolveRailActiveIds, type RailGroup, type RailItem, type RailNav } from './rail-nav'
import styles from './side-rail.module.css'
import { useOpenChoices } from './use-open-choices'

/**
 * The side rail: every core page, grouped as the Studio menu groups them, and HUD's Conversations after Chat
 * (rail-nav.ts), in Geist Mono capitals; the current one in the accent with a 2 px bar on its edge, and
 * aria-current, so the state is never the colour alone. Under the nav, RECENT lists the latest conversations (the
 * SDK's useRecentChats), each opening in the chat, the one on screen marked; nothing until there is one. Docs and
 * Settings sit at its foot, above Auto's dock (none while the host draws its own floating Auto). Every link is the
 * SDK's HostLink: a path inside the app moves the host's router, Docs opens in a new tab. On a phone the same lists
 * stand in the frame's menu instead (src/frame/nav-drawer.tsx), which takes them from here. Hidden (the top bar's
 * MENU, HUD 1.4.0), it slides out to the left and is inert, so nothing in it takes the focus or is read, and Auto in
 * its dock is his still.
 */

export const RAIL_LABEL = 'Sidebar'
export const NAV_LABEL = 'Main'
export const MORE_LABEL = 'More'
export const RECENT_LABEL = 'Recent'
/** How many conversations RECENT lists. */
export const RECENT_SHOWN = 5

export function RailList({ items, state, label }: { readonly items: readonly RailItem[]; readonly state: RailState; readonly label?: string }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {items.map((item) => (
        <li key={item.id}>
          <RailItemView item={item} state={state} />
        </li>
      ))}
    </ul>
  )
}

export function RailGroupList({ group, state }: { readonly group: RailGroup; readonly state: RailState }) {
  const labelId = useId()
  return (
    <div role="group" aria-labelledby={labelId} className={styles.group}>
      <span id={labelId} className={styles.groupLabel}>
        {group.label}
      </span>
      <RailList items={group.items} state={state} />
    </div>
  )
}

/** RECENT: the latest conversations, each opening in the chat, the one the chat shows marked. */
export function RecentList() {
  const labelId = useId()
  const { chats, activeChatId } = useRecentChats(RECENT_SHOWN)
  const onChat = useHostPathname() === CHAT_HREF
  if (chats.length === 0) return null
  return (
    <div role="group" aria-labelledby={labelId} className={styles.group}>
      <span id={labelId} className={styles.groupLabel}>
        {RECENT_LABEL}
      </span>
      <ul className={styles.list}>
        {chats.map((chat) => (
          <li key={chat.id}>
            <HostLink
              href={chatHref(chat.id)}
              className={styles.recent}
              aria-current={onChat && chat.id === activeChatId ? 'page' : undefined}
            >
              <span className={styles.recentTitle}>{conversationTitle(chat)}</span>
            </HostLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export interface SideRailProps {
  /** False while the host draws its floating Auto widget: the dock steps aside, so Auto shows once. */
  readonly dock?: boolean
  /** The rail's id, which the top bar's MENU names. */
  readonly id?: string
  /** True while the viewer has hidden the rail. */
  readonly hidden?: boolean
}

/**
 * The rail's nav for this caller, and what its lists draw from: the item and sub-entry the current page belongs to,
 * and the person's open or closed choices for the groups (view state, held here, never stored).
 */
export function useRailNav(): { readonly nav: RailNav; readonly state: RailState } {
  const coreNav = useCoreNav()
  const nav = useMemo(() => buildRailNav(coreNav), [coreNav])
  const ids = resolveRailActiveIds(useHostPathname(), nav)
  const [choices, setOpen] = useOpenChoices(ids.itemId)
  return { nav, state: { ids, choices, setOpen } }
}

export function SideRail({ dock = true, id, hidden = false }: SideRailProps) {
  const { nav, state } = useRailNav()
  return (
    <aside id={id} className={styles.rail} aria-label={RAIL_LABEL} data-hidden={hidden ? 'true' : undefined} inert={hidden}>
      <nav aria-label={NAV_LABEL} className={styles.nav}>
        {nav.groups.map((group) => (
          <RailGroupList key={group.id} group={group} state={state} />
        ))}
      </nav>
      <RecentList />
      <div className={styles.foot}>
        {nav.footer.length > 0 && <RailList items={nav.footer} state={state} label={MORE_LABEL} />}
        {dock && <AutoDock playing={!hidden} />}
      </div>
    </aside>
  )
}
