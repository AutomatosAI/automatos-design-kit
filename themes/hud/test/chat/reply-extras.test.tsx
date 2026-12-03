// HUD 1.6.0 (SDK 1.6.0): the host's own cards under each of Auto's replies (cards.ReplyExtras), on the harness's fake
// chat, which draws a hidden marker in their place and keeps what each render was given. Once in each of his rows,
// after HUD's suggestion card and the host's other cards and before the SAY chips, with HUD's skip; `onReply` on the
// conversation's newest message only, sending through the chat's send; nothing in your rows; and his words left out
// when a host card holds them (replyWordsAreInExtras), drawn otherwise. Roles, names and attributes; values made up.
import { act, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { host } from '@automatos/theme-harness/host'
import { HudChatPage } from '../../src/chat/hud-chat.tsx'
import { LAST_EXCHANGE_LABEL } from '../../src/chat/phone/phone-transcript.tsx'
import { TICKETS_LABEL } from '../../src/chat/reply-cards.tsx'
import { HUD_REPLY_SKIP } from '../../src/chat/thread/reply-extras.tsx'
import { REPLIES_LABEL } from '../../src/chat/thread/say-replies.tsx'
import { YOU } from '../../src/chat/transcript.tsx'
import { PHONE_WIDTH, resetWindowWidth, setWindowWidth } from '../support/window-width.ts'
import { chipsReply } from '../proactive/parts.ts'
import { SUGGESTION_ID, SUGGESTIONS } from '../proactive/support.ts'
import { ask, HELD, openChat, renderChat, reply, stubClips, toolData, words, yourRow } from './support.tsx'
import type { StoredMessage } from './support.tsx'

const EARLIER = 'Here is the first list.'
const LATER = 'And here is the shorter one.'
const SOMETHING_OFF = "Something's off with that."
/** Two exchanges: Auto's earlier reply and his newest. */
const TWO_REPLIES: readonly StoredMessage[] = [
  { role: 'user', text: 'Shortlist three laptops?' },
  { role: 'assistant', text: EARLIER },
  { role: 'user', text: 'Only the light ones.' },
  { role: 'assistant', text: LATER },
]

const markers = (root: ParentNode = document): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-reply-extras]'))
const follows = (later: Node, earlier: Node): boolean =>
  (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

beforeEach(() => {
  host.reset()
  stubClips()
})

afterEach(() => {
  resetWindowWidth()
})

describe("where the host's cards go", () => {
  it("are drawn once in Auto's row, after his suggestion card and before the SAY chips, with HUD's skip", async () => {
    await renderChat([], [{ role: 'user', text: 'Book my train seat' }, chipsReply(SUGGESTION_ID)])
    act(() => host.setPageQuery('useSuggestions', { data: SUGGESTIONS }))
    const [marker] = markers(reply())
    expect(markers()).toHaveLength(1)
    expect(marker).toHaveAttribute('data-skip', 'brief suggestion reply_chips')
    const card = reply().querySelector('[data-thread-part="suggestion@1"]') as HTMLElement
    expect(follows(marker, card)).toBe(true)
    expect(follows(screen.getByRole('group', { name: REPLIES_LABEL }), marker)).toBe(true)
    expect(HUD_REPLY_SKIP).toEqual(['brief', 'suggestion', 'reply_chips'])
  })

  it("come after the host's ticket cards in the reply that carries them", async () => {
    const ticket = { id: 92, number: '#0042', title: 'Write the comparison', status: 'in_progress', assigned_agent: 'Scout' }
    await renderChat([{ frames: [words('Filed it.'), toolData({ task_card: ticket })] }])
    ask()
    const tickets = await waitFor(() => within(reply()).getByRole('region', { name: TICKETS_LABEL }))
    const [marker] = markers(reply())
    expect(follows(marker, tickets)).toBe(true)
  })

  it('are drawn in none of your rows', async () => {
    await renderChat([], TWO_REPLIES)
    const yours = screen.getAllByRole('article', { name: `${YOU} said` })
    expect(yours).toHaveLength(2)
    expect(yours.flatMap((row) => markers(row))).toHaveLength(0)
    expect(markers()).toHaveLength(2)
    expect(host.replyExtrasDrawn().every(({ message }) => message.role === 'assistant')).toBe(true)
  })
})

describe("the cards' replies", () => {
  it('are given on the newest reply alone, not on an earlier one', async () => {
    await renderChat([], TWO_REPLIES)
    expect(markers().map((marker) => marker.getAttribute('data-on-reply'))).toEqual(['false', 'true'])
  })

  it("send through the chat's send, as your message", async () => {
    await renderChat([HELD], TWO_REPLIES)
    const given = host.replyExtrasDrawn().filter(({ onReply }) => onReply !== undefined)
    const send = given[given.length - 1]?.onReply
    act(() => send?.(SOMETHING_OFF))
    expect(host.chatSent()).toEqual([{ chatId: 'c1', text: SOMETHING_OFF, retry: false }])
    expect(yourRow()).toHaveTextContent(SOMETHING_OFF)
  })

  it("are given on the phone's last exchange too", async () => {
    setWindowWidth(PHONE_WIDTH)
    openChat(TWO_REPLIES)
    render(<HudChatPage />)
    const exchange = await screen.findByRole('region', { name: LAST_EXCHANGE_LABEL })
    expect(markers(exchange).map((marker) => marker.getAttribute('data-on-reply'))).toEqual(['true'])
  })
})

describe("his words when a host card holds them", () => {
  it('are drawn while no card holds them', async () => {
    await renderChat([], TWO_REPLIES)
    expect(reply()).toHaveTextContent(LATER)
    const newestId = markers()[1].getAttribute('data-message-id')
    expect(host.replyWordsAsked()).toContainEqual({ messageId: newestId, skip: HUD_REPLY_SKIP })
  })

  it('are left out while a card holds them, the row and its cards still there', async () => {
    host.setReplyWordsInExtras(true)
    await renderChat([], TWO_REPLIES)
    expect(reply()).not.toHaveTextContent(LATER)
    expect(markers(reply())).toHaveLength(1)
  })
})
