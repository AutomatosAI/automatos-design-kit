// Play 1.6.0 (SDK 1.6.0): the host's own cards under each of Auto's replies (cards.ReplyExtras), on the harness's fake
// chat, which draws a hidden marker in their place and keeps what each render was given. Once in each of his items,
// after his reply and its cards and after Play's suggestion card, before Play's reply chips, with Play's skip;
// `onReply` on the conversation's newest message only, sending through the message box's send; nothing in your items;
// and his words left out when a host card holds them (replyWordsAreInExtras), drawn otherwise. Auto himself is a
// stand-in that shows his state. Roles, names and attributes; every value is made up.
import { writeThemeState } from '@automatos/theme-sdk'
import { act, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AutoMascotProps } from '../../src/components/mascot/auto-mascot.tsx'
import { PlayChat } from '../../src/components/play/chat/play-chat.tsx'
import { PLAY_REPLY_SKIP } from '../../src/components/play/chat/reply-extras.tsx'
import { REPLIES_LABEL } from '../../src/components/play/proactive/reply-chips.tsx'
import { HELLO_KEY, HELLO_STATE } from '../../src/lib/mascot/session.ts'
import { host } from '@automatos/theme-harness/host'
import { NEWER, NEWER_ID, SUGGESTIONS } from '../support/proactive.ts'

vi.mock('../../src/components/mascot/auto-mascot.tsx', async () => {
  const { createElement } = await import('react')
  return {
    AutoMascot: ({ state }: Pick<AutoMascotProps, 'state'>) => createElement('div', { 'data-testid': 'auto', 'data-state': state }),
  }
})

type StoredChat = Parameters<typeof host.setConversations>[0][number]
type StoredMessage = NonNullable<StoredChat['messages']>[number]
type Turn = Parameters<typeof host.setChatScript>[0][number]

const CHAT_ID = 'c1'
const UPDATED = '2026-10-14T09:00:00+00:00'
const EARLIER = 'Here is the first list.'
const LATER = 'Window or aisle?'
const SOMETHING_OFF = "Something's off with that."
const HELD: Turn = { frames: [], hold: true }

/** Auto's reply posting a suggestion and offering two answers. */
const LATER_WITH_PARTS: StoredMessage = {
  role: 'assistant',
  text: LATER,
  parts: [
    { type: 'text', text: LATER },
    { type: 'suggestion@1', suggestion_id: NEWER_ID },
    { type: 'reply_chips@1', replies: ['Window', 'Aisle'] },
  ],
}
/** Two exchanges: Auto's earlier reply and his newest. */
const TWO_REPLIES: readonly StoredMessage[] = [
  { role: 'user', text: 'Shortlist three laptops?' },
  { role: 'assistant', text: EARLIER },
  { role: 'user', text: 'Book me a seat on the Friday train' },
  LATER_WITH_PARTS,
]

const replies = (): HTMLElement[] => screen.getAllByRole('article', { name: 'Auto said' })
const markers = (root: ParentNode = document): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-reply-extras]'))
/** True when `first` comes before `second` in the document. */
const before = (first: Element, second: Element): boolean =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)

/** The stored conversation c1 on screen through its ?chatId= link, with the turns its next sends take. */
async function openStored(turns: readonly Turn[] = []): Promise<HTMLElement> {
  host.setConversations([{ id: CHAT_ID, title: 'Trip', updatedAt: UPDATED, preview: null, messages: TWO_REPLIES }])
  host.setSearchParams(`chatId=${CHAT_ID}`)
  host.setChatScript(turns)
  render(<PlayChat />)
  return screen.findByRole('list', { name: 'Conversation' })
}

beforeEach(() => {
  host.reset()
  writeThemeState(HELLO_KEY, true, HELLO_STATE)
  host.setPageQuery('useSuggestions', { data: SUGGESTIONS })
})

describe("where the host's cards go", () => {
  it("are drawn once in each of Auto's items, after his reply and Play's suggestion card, before Play's chips", async () => {
    await openStored()
    expect(markers()).toHaveLength(2)
    const item = replies()[1].closest('li') as HTMLElement
    const [marker] = markers(item)
    const card = within(item).getByRole('article', { name: `Auto suggests: ${NEWER.title}` })
    expect(before(replies()[1], marker)).toBe(true)
    expect(before(card, marker)).toBe(true)
    expect(before(marker, within(item).getByRole('group', { name: REPLIES_LABEL }))).toBe(true)
  })

  it("leave out the kinds Play draws itself: the brief, the suggestions and the reply chips", async () => {
    await openStored()
    expect(markers().map((marker) => marker.getAttribute('data-skip'))).toEqual([
      'brief suggestion reply_chips',
      'brief suggestion reply_chips',
    ])
    expect(PLAY_REPLY_SKIP).toEqual(['brief', 'suggestion', 'reply_chips'])
  })

  it('are drawn in none of your items', async () => {
    const list = await openStored()
    const items = Array.from(list.children) as HTMLElement[]
    const yours = items.filter((item) => within(item).queryAllByRole('article').length === 0)
    expect(yours).toHaveLength(2)
    expect(yours.flatMap((item) => markers(item))).toHaveLength(0)
    expect(markers(list)).toHaveLength(2)
    expect(host.replyExtrasDrawn().every(({ message }) => message.role === 'assistant')).toBe(true)
  })
})

describe("the cards' replies", () => {
  it('are given on the newest reply alone, not on an earlier one', async () => {
    await openStored()
    expect(markers().map((marker) => marker.getAttribute('data-on-reply'))).toEqual(['false', 'true'])
  })

  it("send through the message box's send, as the person's message", async () => {
    const list = await openStored([HELD])
    const given = host.replyExtrasDrawn().filter(({ onReply }) => onReply !== undefined)
    const send = given[given.length - 1]?.onReply
    act(() => send?.(SOMETHING_OFF))
    expect(host.chatSent()).toEqual([{ chatId: CHAT_ID, text: SOMETHING_OFF, retry: false }])
    expect(within(list).getAllByText(SOMETHING_OFF).length).toBeGreaterThan(0)
  })
})

describe("his words when a host card holds them", () => {
  it('are drawn while no card holds them, Play asking with its skip', async () => {
    await openStored()
    expect(replies()[0]).toHaveTextContent(EARLIER)
    expect(replies()[1]).toHaveTextContent(LATER)
    expect(host.replyWordsAsked().map(({ skip }) => skip)).toContainEqual(PLAY_REPLY_SKIP)
  })

  it('are left out while a card holds them, the reply and its cards still there', async () => {
    host.setReplyWordsInExtras(true)
    await openStored()
    expect(replies()[0]).not.toHaveTextContent(EARLIER)
    expect(replies()[1]).not.toHaveTextContent(LATER)
    expect(markers()).toHaveLength(2)
  })
})
