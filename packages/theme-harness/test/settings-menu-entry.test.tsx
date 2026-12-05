/**
 * The harness's Settings entry, after core's menu (core_menu/entries.py, PRD-293): every signed-in person has it,
 * whatever their role, because Settings is the same page for every role and shows each person their own sections.
 * Its description is core's. Workspace Admin stays an admin's entry.
 */
import { type CoreNav, type CoreNavItem, useCoreNav } from '@automatos/theme-sdk'
import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { host } from '../src/host.ts'

const SETTINGS_DESCRIPTION = 'Your profile, the workspace and the install'

let shown: CoreNav | null = null

function Menu() {
  shown = useCoreNav()
  return null
}

function drawn(): CoreNav {
  render(<Menu />)
  if (shown === null) throw new Error('The menu was not drawn.')
  return shown
}

const item = (nav: CoreNav, id: string): CoreNavItem | undefined => [...nav.primary, ...nav.footer].find((entry) => entry.id === id)

beforeEach(() => {
  host.reset()
  shown = null
})

describe("the harness's Settings entry", () => {
  it.each(['local', 'saas'] as const)('is in the footer for a person who is not an admin, on the %s edition', (edition) => {
    act(() => {
      host.setEdition(edition)
      host.setRole({ isAdmin: false })
    })
    const nav = drawn()
    expect(nav.footer.find((entry) => entry.id === 'settings')).toMatchObject({
      label: 'Settings', description: SETTINGS_DESCRIPTION, href: '/settings', external: false,
    })
  })

  it('is there for an admin too, and Workspace Admin stays an admin entry', () => {
    act(() => {
      host.setEdition('saas')
      host.setRole({ isAdmin: false })
    })
    expect(item(drawn(), 'admin')).toBeUndefined()
    act(() => host.setRole({ isAdmin: true }))
    const nav = drawn()
    expect(item(nav, 'settings')?.description).toBe(SETTINGS_DESCRIPTION)
    expect(item(nav, 'admin')).toBeDefined()
  })
})
