/**
 * SDK 1.6.0: the stand-ins for SDK card `ReplyExtras` and its question `replyWordsAreInExtras`. They mirror core's
 * frontend/lib/theme-sdk/host-cards/reply-extras.tsx (at 1ebaa9f453cb3cec4e918beade491a1e80a7e219) where a theme
 * depends on it: the props checked as core checks them (`skip` a list, its unknown names ignored; `onReply` a function
 * or left out; a TypeError naming the prop otherwise), and nothing drawn for a value that is no message or for a
 * person's message.
 *
 * Core draws the host's own cards from the core message it kept beside the copy the chat area handed out; the harness
 * keeps no core message, so ReplyExtras draws a marker in their place under each of Auto's replies: an empty, hidden
 * element (`data-reply-extras`) carrying the message's id (`data-message-id`), the kinds skipped (`data-skip`, the
 * known ones in core's order, space-separated), whether `onReply` was given (`data-on-reply`) and the theme's
 * `className` as a data attribute (`data-class-name`, never as a class, so the marker takes no room in a shot). Each
 * render's props are kept (internal/scripted/reply-extras-log.ts, host.replyExtrasDrawn()), so a test calls `onReply`
 * as a chip would. replyWordsAreInExtras answers what the test set (host.setReplyWordsInExtras; false until then) and
 * keeps each question (host.replyWordsAsked()).
 */
import type { ReactElement } from 'react'
import type { HostChatMessage } from '@automatos/theme-sdk'
import { checkedSkip, handlerOf } from '../../internal/proactive/props.ts'
import { answerReplyWords, recordReplyExtras } from '../../internal/scripted/reply-extras-log.ts'

type Sdk = typeof import('@automatos/theme-sdk')

const CARD = 'ReplyExtras'
const QUESTION = 'replyWordsAreInExtras'

/** A value the chat area could have handed out: an object with an id (core keeps the real ones in a WeakMap). */
function isMessage(value: unknown): value is HostChatMessage {
  return typeof value === 'object' && value !== null && typeof (value as { readonly id?: unknown }).id === 'string'
}

/** cards.ReplyExtras: a hidden marker under one of Auto's replies, in place of the host's cards. */
export const ReplyExtras: Sdk['ReplyExtras'] = function ReplyExtras(props): ReactElement | null {
  const { message, skip, onReply, className } = props
  const reply = handlerOf(onReply, CARD, 'onReply')
  const skipped = checkedSkip(skip, CARD)
  recordReplyExtras(props)
  if (!isMessage(message) || message.role !== 'assistant') return null
  return (
    <div
      hidden
      data-reply-extras=""
      data-message-id={message.id}
      data-skip={skipped.join(' ')}
      data-on-reply={reply === undefined ? 'false' : 'true'}
      data-class-name={className}
    />
  )
}

/** cards.replyWordsAreInExtras: what the test set, for a message; false for anything else. */
export const replyWordsAreInExtras: Sdk['replyWordsAreInExtras'] = function replyWordsAreInExtras(message, skip) {
  const skipped = checkedSkip(skip, QUESTION)
  return isMessage(message) ? answerReplyWords(message, skipped) : false
}
