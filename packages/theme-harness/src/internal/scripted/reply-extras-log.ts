/**
 * SDK 1.6.0: what the stand-ins of `cards.ReplyExtras` and `cards.replyWordsAreInExtras` (src/sdk/cards/reply-extras.tsx)
 * keep for a test, and what a test sets them to answer. Not an SDK name.
 *
 * Core's ReplyExtras draws the host's cards from the core message it keeps beside each message the chat area hands out,
 * and replyWordsAreInExtras answers from the same message. The harness keeps no core message, so a test reads what a
 * theme drew with (`replyExtrasDrawn`: the props of each render, oldest first, `onReply` among them) and what it asked
 * (`replyWordsAsked`), and sets what replyWordsAreInExtras answers (`setReplyWordsInExtras`: true, false or a function of
 * the message and the kinds skipped; false until a test sets it, so a theme draws a reply's words as before).
 */
import type { HostChatMessage, ReplyExtraKind, ReplyExtrasProps } from '@automatos/theme-sdk'
import { log } from '../cell.ts'

/** What replyWordsAreInExtras answers: one answer for every message, or one per message and skipped kinds. */
export type ReplyWordsAnswer = boolean | ((message: HostChatMessage, skip: readonly ReplyExtraKind[]) => boolean)

/** One question a theme asked: the message's id and the kinds it said it skips (the known ones, in core's order). */
export interface ReplyWordsAsk {
  readonly messageId: string
  readonly skip: readonly ReplyExtraKind[]
}

const NOT_IN_EXTRAS: ReplyWordsAnswer = false

const drawn = log<ReplyExtrasProps>()
const asked = log<ReplyWordsAsk>()
let answer: ReplyWordsAnswer = NOT_IN_EXTRAS

export function recordReplyExtras(props: ReplyExtrasProps): void {
  drawn.add(Object.freeze({ ...props }))
}

/** What replyWordsAreInExtras answers for `message`, kept as asked. */
export function answerReplyWords(message: HostChatMessage, skip: readonly ReplyExtraKind[]): boolean {
  asked.add(Object.freeze({ messageId: message.id, skip }))
  return typeof answer === 'function' ? answer(message, skip) === true : answer
}

/** Sets what replyWordsAreInExtras answers from now on; anything but true, false or a function throws. */
function setReplyWordsInExtras(next: ReplyWordsAnswer): void {
  if (typeof next !== 'boolean' && typeof next !== 'function') {
    throw new TypeError('setReplyWordsInExtras needs true, false or a function of the message and the kinds skipped.')
  }
  answer = next
}

/** The props of every ReplyExtras render since the last reset, oldest first. */
function replyExtrasDrawn(): readonly ReplyExtrasProps[] {
  return drawn.all()
}

/** Every replyWordsAreInExtras question since the last reset, oldest first. */
function replyWordsAsked(): readonly ReplyWordsAsk[] {
  return asked.all()
}

export const replyExtrasControls = Object.freeze({ setReplyWordsInExtras, replyExtrasDrawn, replyWordsAsked })

export function resetReplyExtras(): void {
  drawn.clear()
  asked.clear()
  answer = NOT_IN_EXTRAS
}
