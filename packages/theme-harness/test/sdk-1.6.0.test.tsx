/**
 * SDK 1.6.0: the stand-ins of cards.ReplyExtras and cards.replyWordsAreInExtras (src/sdk/cards/reply-extras.tsx, after
 * core's host-cards/reply-extras.tsx at 1ebaa9f453cb3cec4e918beade491a1e80a7e219), through the fake host as a theme's
 * test drives them. ReplyExtras draws a hidden marker under each of Auto's replies with the message's id, the kinds
 * skipped (the known ones, in core's order) and whether onReply was given, nothing for a person's message or a value
 * that is no message, and keeps each render's props, so a test can call onReply as a chip would; its props are checked
 * as core checks them. replyWordsAreInExtras answers false until a test sets it, keeps each question, and throws for a
 * skip that is no list. Every value is made up.
 */
import {
  type HostChatConversation, type HostChatMessage, type ReplyExtraKind, ReplyExtras, replyWordsAreInExtras, useChatController,
} from '@automatos/theme-sdk'
import { cleanup, render, screen } from '@testing-library/react'
import { Component, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { host } from '../src/host.ts'

const CHAT_ID = 'c-extras'
const QUESTION = 'Post this to the team'
const ANSWER = 'I need Slack connected for that.'
const SKIP: readonly ReplyExtraKind[] = ['reply_chips', 'brief', 'suggestion']
const MARKER = '[data-reply-extras]'

let shown: readonly HostChatMessage[] = []

/** A theme's error boundary: what a card threw, as one line. */
class Caught extends Component<{ readonly children: ReactNode }, { readonly error: Error | null }> {
  override state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  override render() {
    return this.state.error === null ? this.props.children : <p role="alert">{this.state.error.message}</p>
  }
}

function Thread({ conversation, onReply }: { readonly conversation: HostChatConversation; readonly onReply?: (text: string) => void }) {
  const chat = useChatController(conversation)
  shown = chat.messages
  return (
    <ol>
      {chat.messages.map((message) => (
        <li key={message.id}>
          <ReplyExtras message={message} skip={SKIP} onReply={onReply} className="extras" />
        </li>
      ))}
    </ol>
  )
}

function ChatScreen({ onReply }: { readonly onReply?: (text: string) => void }) {
  const { conversation } = useChatController()
  return conversation === null ? null : <Thread key={conversation.key} conversation={conversation} onReply={onReply} />
}

/** The stored conversation, a question and Auto's answer, on screen. */
function opened(onReply?: (text: string) => void): void {
  host.setConversations([
    { id: CHAT_ID, title: 'Post', updatedAt: '2026-10-14T09:00:00+00:00', preview: null, messages: [
      { role: 'user', text: QUESTION },
      { role: 'assistant', text: ANSWER },
    ] },
  ])
  host.setSearchParams(`chatId=${CHAT_ID}`)
  render(<ChatScreen onReply={onReply} />)
}

const markers = (): HTMLElement[] => Array.from(document.querySelectorAll<HTMLElement>(MARKER))
const reply = (): HostChatMessage => {
  const found = shown.find((message) => message.role === 'assistant')
  if (found === undefined) throw new Error('No reply on screen.')
  return found
}

beforeEach(() => {
  host.reset()
  shown = []
})

describe('ReplyExtras', () => {
  it("draws one hidden marker, under Auto's reply alone, with its id, the kinds skipped in core's order and the class", () => {
    opened()
    expect(markers()).toHaveLength(1)
    const [marker] = markers()
    expect(marker.hidden).toBe(true)
    expect(marker.getAttribute('data-message-id')).toBe(reply().id)
    expect(marker.getAttribute('data-skip')).toBe('brief suggestion reply_chips')
    expect(marker.getAttribute('data-on-reply')).toBe('false')
    expect(marker.getAttribute('data-class-name')).toBe('extras')
    expect(marker.className).toBe('')
  })

  it('says when onReply was given, and keeps each render\'s props so a test calls it as a chip would', () => {
    const sent = vi.fn<(text: string) => void>()
    opened(sent)
    expect(markers()[0].getAttribute('data-on-reply')).toBe('true')
    const drawn = host.replyExtrasDrawn().filter((props) => props.message.id === reply().id).at(-1)
    drawn?.onReply?.('Connect Slack')
    expect(sent).toHaveBeenCalledWith('Connect Slack')
    expect(host.replyExtrasDrawn().some((props) => props.message.role === 'user')).toBe(true)
  })

  it('draws nothing for a value that is no message, ignores a kind it does not know, and forgets its renders on reset', () => {
    const { container } = render(<ReplyExtras message={null as unknown as HostChatMessage} />)
    expect(container.innerHTML).toBe('')
    opened()
    render(<ReplyExtras message={reply()} skip={['follow_up', 'later' as ReplyExtraKind]} />)
    expect(markers()[1].getAttribute('data-skip')).toBe('follow_up')
    cleanup() // nothing mounted, so nothing can draw again after the reset
    host.reset()
    expect(host.replyExtrasDrawn()).toEqual([])
  })

  it('throws, naming the prop, for a skip that is no list and an onReply that is no function', () => {
    opened()
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(<Caught><ReplyExtras message={reply()} skip={'brief' as unknown as ReplyExtraKind[]} /></Caught>)
    render(<Caught><ReplyExtras message={reply()} onReply={'send' as unknown as () => void} /></Caught>)
    expect(screen.getAllByRole('alert').map((alert) => alert.textContent)).toEqual([
      'Automatos theme SDK: ReplyExtras needs skip to be a list of brief, suggestion, connect_app, calibration, follow_up, reply_chips.',
      'Automatos theme SDK: ReplyExtras needs onReply to be a function.',
    ])
    quiet.mockRestore()
  })
})

describe('replyWordsAreInExtras', () => {
  it('answers false until a test sets it, then what it set, and keeps each question with the kinds skipped', () => {
    opened()
    expect(replyWordsAreInExtras(reply(), SKIP)).toBe(false)
    host.setReplyWordsInExtras(true)
    expect(replyWordsAreInExtras(reply())).toBe(true)
    host.setReplyWordsInExtras((message, skip) => message.id === reply().id && !skip.includes('calibration'))
    expect(replyWordsAreInExtras(reply(), SKIP)).toBe(true)
    expect(replyWordsAreInExtras(reply(), ['calibration'])).toBe(false)
    expect(host.replyWordsAsked()).toEqual([
      { messageId: reply().id, skip: ['brief', 'suggestion', 'reply_chips'] },
      { messageId: reply().id, skip: [] },
      { messageId: reply().id, skip: ['brief', 'suggestion', 'reply_chips'] },
      { messageId: reply().id, skip: ['calibration'] },
    ])
  })

  it('is false for a value that is no message, throws for a skip that is no list, and goes back to false on reset', () => {
    opened()
    host.setReplyWordsInExtras(true)
    expect(replyWordsAreInExtras(undefined as unknown as HostChatMessage)).toBe(false)
    expect(() => replyWordsAreInExtras(reply(), 'brief' as unknown as ReplyExtraKind[])).toThrow(TypeError)
    host.reset()
    expect(replyWordsAreInExtras(reply())).toBe(false)
    expect(host.replyWordsAsked()).toEqual([{ messageId: reply().id, skip: [] }])
  })
})
