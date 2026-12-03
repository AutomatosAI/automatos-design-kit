import { type HostChatMessage, type ReplyExtraKind, ReplyExtras, replyWordsAreInExtras } from '@automatos/theme-sdk'

import cards from '../cards.module.css'

/**
 * HUD 1.6.0 (SDK 1.6.0): the host's own cards under one of Auto's replies (cards.ReplyExtras), as Studio draws them:
 * the "Connect <App>" card when Auto asks to connect an app, the calibration card a reply carries and the follow-up
 * lines, and whatever card the host adds there later. HUD draws the day's brief, the suggestions and the reply chips
 * itself (thread-brief.tsx, thread-suggestion.tsx, say-replies.tsx), so the host leaves those kinds out
 * (HUD_REPLY_SKIP). They stand in the reply after the host's other cards (ReplyCards) and before the receipts and the
 * SAY chips, in the column the host's cards use (cards.module.css .stack); the host draws nothing, and HUD adds no box,
 * when a reply carries nothing. `onReply` is the message box's own send, given on the conversation's newest message
 * only: the calibration card's Something's off sends through it.
 */

/** The kinds HUD draws itself, so the host leaves them out. */
export const HUD_REPLY_SKIP: readonly ReplyExtraKind[] = Object.freeze(['brief', 'suggestion', 'reply_chips'])

/** A card under the reply holds its words (the calibration card), so HUD leaves them out of the reply. */
export function wordsInExtras(message: HostChatMessage): boolean {
  return replyWordsAreInExtras(message, HUD_REPLY_SKIP)
}

export interface HudReplyExtrasProps {
  readonly message: HostChatMessage
  /** Sends a reply as your message: on the conversation's newest message only. */
  readonly onReply?: (text: string) => boolean
}

export function HudReplyExtras({ message, onReply }: HudReplyExtrasProps) {
  if (message.role !== 'assistant') return null
  return <ReplyExtras message={message} skip={HUD_REPLY_SKIP} onReply={onReply} className={cards.stack} />
}
