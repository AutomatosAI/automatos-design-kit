// Candy 1.2.0 (SDK 1.6.0), after themes/arcade/test/reply-extras.test.tsx (Arcade 1.2.0): the host's own cards under
// each of Auto's replies (cards.ReplyExtras), on the harness's fake chat, which draws a hidden marker in their place and
// keeps what each render was given. Once in each of his replies, after the host's ticket cards, skipping nothing;
// `onReply` on the conversation's newest message only, sending through the message box's send; nothing in your
// bubbles; and no bubble for his words when a host card holds them (replyWordsAreInExtras), one otherwise. Roles, names
// and attributes; every value is made up.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { host } from '@automatos/theme-harness/host'

import { TICKETS_LABEL } from '../src/chat/cards.tsx'
import { ChatPage } from '../src/chat/chat-page.tsx'
import { PLACEHOLDER } from '../src/chat/composer.tsx'
import { AUTO_SAID, YOU_SAID } from '../src/chat/entries.tsx'
import { THREAD_LABEL } from '../src/chat/thread.tsx'

type Turn = Parameters<typeof host.setChatScript>[0][number]
type StoredChat = Parameters<typeof host.setConversations>[0][number]
type StoredMessage = NonNullable<StoredChat['messages']>[number]

const CHAT_ID = 'c-1'
const EARLIER = 'Here are three post ideas.'
const LATER = 'And here is the one for Friday.'
const SOMETHING_OFF = "Something's off with that."
const HELD: Turn = { frames: [], hold: true }
/** Two exchanges: Auto's earlier reply and his newest. */
const TWO_REPLIES: readonly StoredMessage[] = [
  { role: 'user', text: 'Ideas for the spring launch?' },
  { role: 'assistant', text: EARLIER },
  { role: 'user', text: 'Only the Friday one.' },
  { role: 'assistant', text: LATER },
]

const thread = (): HTMLElement => screen.getByRole('region', { name: THREAD_LABEL })
const autoReplies = (): HTMLElement[] => within(thread()).getAllByRole('article', { name: AUTO_SAID })
const yourBubbles = (): HTMLElement[] => within(thread()).getAllByRole('article', { name: YOU_SAID })
const markers = (root: ParentNode = document): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-reply-extras]'))
const follows = (later: Node, earlier: Node): boolean =>
  (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

/** The stored conversation on screen through its ?chatId= link, with the turns its next sends take. */
async function openStored(turns: readonly Turn[] = []): Promise<void> {
  const stored: StoredChat = { id: CHAT_ID, title: 'Spring launch', updatedAt: '2026-10-29T09:00:00Z', preview: null, messages: TWO_REPLIES }
  host.setConversations([stored])
  host.setSearchParams(`chatId=${CHAT_ID}`)
  host.setChatScript(turns)
  render(<ChatPage />)
  await waitFor(() => expect(autoReplies()).toHaveLength(2))
}

beforeEach(() => {
  host.reset()
})

describe("where the host's cards go", () => {
  it("are drawn once in each of Auto's replies, skipping nothing", async () => {
    await openStored()
    expect(autoReplies().map((reply) => markers(reply).length)).toEqual([1, 1])
    expect(markers().map((marker) => marker.getAttribute('data-skip'))).toEqual(['', ''])
  })

  it("come after the host's ticket cards in the reply that carries them", async () => {
    const ticket = { id: 92, number: '#0042', title: 'Write the launch post', status: 'in_progress', assigned_agent: 'Quill' }
    host.setChatScript([{ frames: [{ text: 'Filed it.' }, { data: { type: 'tool-data', data: { task_card: ticket } } }] }])
    render(<ChatPage />)
    const box = await screen.findByRole('textbox', { name: PLACEHOLDER })
    fireEvent.change(box, { target: { value: 'File it' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    const tickets = await within(thread()).findByRole('region', { name: TICKETS_LABEL })
    const reply = tickets.closest('article') as HTMLElement
    expect(markers(reply)).toHaveLength(1)
    expect(follows(markers(reply)[0], tickets)).toBe(true)
  })

  it('are drawn in none of your bubbles', async () => {
    await openStored()
    expect(yourBubbles().flatMap((bubble) => markers(bubble))).toHaveLength(0)
    expect(markers(thread())).toHaveLength(2)
    expect(host.replyExtrasDrawn().every(({ message }) => message.role === 'assistant')).toBe(true)
  })
})

describe("the cards' replies", () => {
  it('are given on the newest reply alone, not on an earlier one', async () => {
    await openStored()
    expect(markers().map((marker) => marker.getAttribute('data-on-reply'))).toEqual(['false', 'true'])
  })

  it("send through the message box's send, as your message", async () => {
    await openStored([HELD])
    const given = host.replyExtrasDrawn().filter(({ onReply }) => onReply !== undefined)
    const send = given[given.length - 1]?.onReply
    act(() => send?.(SOMETHING_OFF))
    expect(host.chatSent()).toEqual([{ chatId: CHAT_ID, text: SOMETHING_OFF, retry: false }])
    const bubbles = yourBubbles()
    expect(bubbles[bubbles.length - 1]).toHaveTextContent(SOMETHING_OFF)
  })
})

describe("his words when a host card holds them", () => {
  it('are in his bubbles while no card holds them', async () => {
    await openStored()
    expect(autoReplies()[0]).toHaveTextContent(EARLIER)
    expect(autoReplies()[1]).toHaveTextContent(LATER)
    expect(host.replyWordsAsked().map(({ skip }) => skip)).toContainEqual([])
  })

  it('get no bubble while a card holds them, the reply and its cards still there', async () => {
    host.setReplyWordsInExtras(true)
    await openStored()
    expect(thread()).not.toHaveTextContent(EARLIER)
    expect(thread()).not.toHaveTextContent(LATER)
    expect(autoReplies().map((reply) => markers(reply).length)).toEqual([1, 1])
  })
})
