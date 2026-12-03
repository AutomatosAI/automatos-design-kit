// Arcade 1.2.0 (SDK 1.6.0): the host's own cards under each of Auto's replies (cards.ReplyExtras), on the harness's
// fake chat, which draws a hidden marker in their place and keeps what each render was given. Once in each of his
// story entries, after the host's ticket cards, skipping nothing; `onReply` on the conversation's newest message only,
// sending through the message box's send; nothing in your lines; and his words left out of the story and the dialogue
// box when a host card holds them (replyWordsAreInExtras), said otherwise. Roles, names and attributes; values made up.
import type { HostChatMessage } from '@automatos/theme-sdk'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { host } from '@automatos/theme-harness/host'

import { TICKETS_LABEL } from '../src/chat/cards.tsx'
import { ChatPage } from '../src/chat/chat-page.tsx'
import { PLACEHOLDER } from '../src/chat/composer.tsx'
import { DIALOGUE_LABEL } from '../src/chat/dialogue.tsx'
import { AUTO, YOU } from '../src/chat/entries.tsx'
import { type Saying, withoutHeldWords, YOUR_MOVE } from '../src/chat/saying.ts'
import { STORY_LABEL } from '../src/chat/story.tsx'
import { resetWindowWidth } from './support/window-width.ts'

type Turn = Parameters<typeof host.setChatScript>[0][number]
type StoredChat = Parameters<typeof host.setConversations>[0][number]
type StoredMessage = NonNullable<StoredChat['messages']>[number]

const CHAT_ID = 'c-1'
const EARLIER = 'Here is the first list.'
const LATER = 'And here is the shorter one.'
const SOMETHING_OFF = "Something's off with that."
const HELD: Turn = { frames: [], hold: true }
/** Two exchanges: Auto's earlier reply and his newest. */
const TWO_REPLIES: readonly StoredMessage[] = [
  { role: 'user', text: 'Shortlist three laptops?' },
  { role: 'assistant', text: EARLIER },
  { role: 'user', text: 'Only the light ones.' },
  { role: 'assistant', text: LATER },
]

const story = (): HTMLElement => screen.getByRole('region', { name: STORY_LABEL })
const dialogue = (): HTMLElement => screen.getByRole('region', { name: DIALOGUE_LABEL })
const autoEntries = (): HTMLElement[] => within(story()).getAllByRole('article', { name: `${AUTO} said` })
const markers = (root: ParentNode = document): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-reply-extras]'))
const follows = (later: Node, earlier: Node): boolean =>
  (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

/** The stored conversation on screen through its ?chatId= link, with the turns its next sends take. */
async function openStored(messages: readonly StoredMessage[] = TWO_REPLIES, turns: readonly Turn[] = []) {
  const stored: StoredChat = { id: CHAT_ID, title: 'Laptop for uni', updatedAt: '2026-10-29T09:00:00Z', preview: null, messages }
  host.setConversations([stored])
  host.setSearchParams(`chatId=${CHAT_ID}`)
  host.setChatScript(turns)
  render(<ChatPage />)
  const replies = messages.filter(({ role }) => role === 'assistant').length
  await waitFor(() => expect(autoEntries()).toHaveLength(replies))
}

beforeEach(() => {
  host.reset()
  host.setReducedMotion(true)
})

afterEach(() => {
  resetWindowWidth()
})

describe("where the host's cards go", () => {
  it("are drawn once in each of Auto's entries, skipping nothing", async () => {
    await openStored()
    expect(autoEntries().map((entry) => markers(entry).length)).toEqual([1, 1])
    expect(markers().map((marker) => marker.getAttribute('data-skip'))).toEqual(['', ''])
  })

  it("come after the host's ticket cards in the reply that carries them", async () => {
    const ticket = { id: 92, number: '#0042', title: 'Write the comparison', status: 'in_progress', assigned_agent: 'Scout' }
    host.setChatScript([{ frames: [{ text: 'Filed it.' }, { data: { type: 'tool-data', data: { task_card: ticket } } }] }])
    render(<ChatPage />)
    const box = await screen.findByRole('textbox', { name: PLACEHOLDER })
    fireEvent.change(box, { target: { value: 'File it' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    const tickets = await within(story()).findByRole('region', { name: TICKETS_LABEL })
    const entry = tickets.closest('article') as HTMLElement
    expect(markers(entry)).toHaveLength(1)
    expect(follows(markers(entry)[0], tickets)).toBe(true)
  })

  it('are drawn in none of your lines', async () => {
    await openStored()
    const yours = within(story()).getAllByRole('article', { name: `${YOU} said` })
    expect(yours.flatMap((line) => markers(line))).toHaveLength(0)
    expect(markers(story())).toHaveLength(2)
    expect(host.replyExtrasDrawn().every(({ message }) => message.role === 'assistant')).toBe(true)
  })
})

describe("the cards' replies", () => {
  it('are given on the newest reply alone, not on an earlier one', async () => {
    await openStored()
    expect(markers().map((marker) => marker.getAttribute('data-on-reply'))).toEqual(['false', 'true'])
  })

  it("send through the message box's send, as your message", async () => {
    await openStored(TWO_REPLIES, [HELD])
    const given = host.replyExtrasDrawn().filter(({ onReply }) => onReply !== undefined)
    const send = given[given.length - 1]?.onReply
    act(() => send?.(SOMETHING_OFF))
    expect(host.chatSent()).toEqual([{ chatId: CHAT_ID, text: SOMETHING_OFF, retry: false }])
    const yours = within(story()).getAllByRole('article', { name: `${YOU} said` })
    expect(yours[yours.length - 1]).toHaveTextContent(SOMETHING_OFF)
  })
})

describe("his words when a host card holds them", () => {
  it('are in the story and the dialogue box while no card holds them', async () => {
    await openStored()
    expect(story()).toHaveTextContent(EARLIER)
    await waitFor(() => expect(dialogue()).toHaveTextContent(LATER))
    expect(host.replyWordsAsked().map(({ skip }) => skip)).toContainEqual([])
  })

  it('are left out of both while a card holds them, the dialogue box saying it is your move', async () => {
    host.setReplyWordsInExtras(true)
    await openStored()
    expect(story()).not.toHaveTextContent(EARLIER)
    expect(screen.queryByText(LATER)).toBeNull()
    await waitFor(() => expect(dialogue()).toHaveTextContent(YOUR_MOVE))
    expect(markers()).toHaveLength(2)
  })

  it('leave a reply the box says alone when no card holds its words', () => {
    const message = { id: 'm1', role: 'assistant', text: LATER } as HostChatMessage
    const reply: Saying = { kind: 'reply', message }
    expect(withoutHeldWords(reply, () => false)).toBe(reply)
    expect(withoutHeldWords(reply, () => true)).toEqual({ kind: 'quiet' })
    expect(withoutHeldWords({ kind: 'greeting' }, () => true)).toEqual({ kind: 'greeting' })
  })
})
