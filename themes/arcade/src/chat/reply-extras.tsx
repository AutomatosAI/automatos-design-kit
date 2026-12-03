import { type HostChatMessage, ReplyExtras, replyWordsAreInExtras } from '@automatos/theme-sdk'

import styles from './chat.module.css'
import ui from '../ui/ui.module.css'

/**
 * Arcade 1.2.0 (SDK 1.6.0): the host's own cards under one of Auto's replies (cards.ReplyExtras), as Studio draws
 * them: the day's brief and the suggestions he posted, the "Connect <App>" card when he asks to connect an app, the
 * calibration card, the follow-up lines and his reply chips. Arcade draws none of these itself, so it skips none. They
 * stand in his story entry after the host's other cards (ReplyCards), in the card column, in the host strip's type at
 * a host card's width (ui.module.css .host, chat.module.css .hostCard and .extras). The column's offset alone, and no
 * layout of Arcade's: the class lands on the host's chip row too, so .cardStack's flex column would stack the chips.
 * The host draws nothing, and Arcade adds no box, when a reply carries nothing. `onReply` is the message box's own send, given on the conversation's newest
 * message only: the chips and the calibration card's Something's off send through it.
 */

const EXTRAS_CLASS = `${ui.host} ${styles.hostCard} ${styles.extras}`

/** A card under the reply holds its words (the brief or the calibration): the story and the dialogue leave them out. */
export function wordsInExtras(message: HostChatMessage): boolean {
  return replyWordsAreInExtras(message)
}

export interface ArcadeReplyExtrasProps {
  readonly message: HostChatMessage
  /** Sends a reply as your message: on the conversation's newest message only. */
  readonly onReply?: (text: string) => boolean
}

export function ArcadeReplyExtras({ message, onReply }: ArcadeReplyExtrasProps) {
  if (message.role !== 'assistant') return null
  return <ReplyExtras message={message} onReply={onReply} className={EXTRAS_CLASS} />
}
