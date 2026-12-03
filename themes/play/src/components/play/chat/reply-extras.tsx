'use client'

import { type HostChatMessage, type ReplyExtraKind, ReplyExtras, replyWordsAreInExtras } from '@automatos/theme-sdk'

import proactive from '../proactive/proactive.module.css'

/**
 * Play 1.6.0 (SDK 1.6.0) — the host's own cards under one of Auto's replies (cards.ReplyExtras), as Studio draws them:
 * the "Connect <App>" card when Auto asks to connect an app, the calibration card a reply carries and the follow-up
 * lines, and whatever card the host adds there later. Play draws the day's brief, the suggestions and the reply chips
 * itself (play-brief.tsx, thread-suggestions.tsx, reply-chips.tsx), so the host leaves those kinds out
 * (PLAY_REPLY_SKIP). They stand under the reply, after Play's suggestion cards and before its chips, in the suggestion
 * cards' column (proactive.module.css .thread); the host draws nothing, and Play adds no box, when a reply carries
 * nothing. `onReply` is the message box's own send, given on the conversation's newest message only: the calibration
 * card's Something's off sends through it.
 */

/** The kinds Play draws itself, so the host leaves them out. */
export const PLAY_REPLY_SKIP: readonly ReplyExtraKind[] = Object.freeze(['brief', 'suggestion', 'reply_chips'])

/** A card under the reply holds its words (the calibration card), so Play leaves them out of the reply. */
export function wordsInExtras(message: HostChatMessage): boolean {
  return replyWordsAreInExtras(message, PLAY_REPLY_SKIP)
}

export interface PlayReplyExtrasProps {
  readonly message: HostChatMessage
  /** Sends a reply as the person's message: on the conversation's newest message only. */
  readonly onReply?: (text: string) => boolean
}

export function PlayReplyExtras({ message, onReply }: PlayReplyExtrasProps) {
  if (message.role !== 'assistant') return null
  return <ReplyExtras message={message} skip={PLAY_REPLY_SKIP} onReply={onReply} className={proactive.thread} />
}
