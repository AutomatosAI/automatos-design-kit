// After themes/arcade/src/chat/reply-extras.tsx (Arcade 1.2.0): the same host cards under a reply, in Candy's column.
import { type HostChatMessage, ReplyExtras, replyWordsAreInExtras } from '@automatos/theme-sdk'

import styles from './cards.module.css'
import ui from '../ui/ui.module.css'

/**
 * Candy 1.2.0 (SDK 1.6.0): the host's own cards under one of Auto's replies (cards.ReplyExtras), as Studio draws them:
 * the day's brief and the suggestions he posted, the "Connect <App>" card when he asks to connect an app, the
 * calibration card, the follow-up lines and his reply chips. Candy draws none of these itself, so it skips none. They
 * stand in his reply's column after the host's other cards (ReplyCards), each in the host's type at a host card's
 * width (ui.module.css .host, cards.module.css .hostCard); the host draws nothing, and Candy adds no box, when a reply
 * carries nothing. `onReply` is the message box's own send, given on the conversation's newest message only: the chips
 * and the calibration card's Something's off send through it.
 */

const EXTRAS_CLASS = `${ui.host} ${styles.hostCard}`

/** A card under the reply holds its words (the brief or the calibration), so Candy draws no bubble for them. */
export function wordsInExtras(message: HostChatMessage): boolean {
  return replyWordsAreInExtras(message)
}

export interface CandyReplyExtrasProps {
  readonly message: HostChatMessage
  /** Sends a reply as your message: on the conversation's newest message only. */
  readonly onReply?: (text: string) => boolean
}

export function CandyReplyExtras({ message, onReply }: CandyReplyExtrasProps) {
  if (message.role !== 'assistant') return null
  return <ReplyExtras message={message} onReply={onReply} className={EXTRAS_CLASS} />
}
