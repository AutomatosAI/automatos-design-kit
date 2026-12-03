/**
 * PRD-261 B-02c: the fake of SDK area `cards`. It mirrors core's frontend/lib/theme-sdk/cards.ts (at
 * 101a0bf33f64fb4f89af81b4293415be60b661ac), which re-exports the host's cards from host-cards/*: here each is a
 * stand-in (src/sdk/cards/*.tsx) with the props of packages/theme-sdk/areas/cards.d.ts and data-protected-surface on
 * its root, but AiLabelFence, which draws its children alone, as core's does since #1365 (frame-cards.tsx). The
 * approvals are checked as core checks them; no card makes a call: each click is kept, for a test to read through
 * cardsControls.cardActions (host.ts gathers the controls), as are MarkdownView's props (cardsControls.markdownViews);
 * resetCards forgets them. SDK 1.3.0 (PRD-268) adds the proactive defaults, after core's host-cards/proactive-cards.tsx at
 * 1a8956c874dc42cff05b96f431c50b7d722a71aa: BriefCard, SuggestionCard, StatusLabel, ReadinessList, CalibrationCard and
 * ReplyChips, each with core's prop checks, words, data attributes and AI marks; and an approval's `approval_view`.
 * SDK 1.6.0 adds ReplyExtras and replyWordsAreInExtras, after core's host-cards/reply-extras.tsx at
 * 1ebaa9f453cb3cec4e918beade491a1e80a7e219 (src/sdk/cards/reply-extras.tsx): a hidden marker under each of Auto's
 * replies in place of the host's cards, each render's props kept (replyExtrasDrawn), and the question answering what a
 * test set (setReplyWordsInExtras), each one kept (replyWordsAsked).
 */
import { cardActions, markdownViews, resetCardsLog } from '../internal/scripted/cards-log.ts'
import { replyExtrasControls, resetReplyExtras } from '../internal/scripted/reply-extras-log.ts'

export { MissionApproval, ToolApproval } from './cards/approvals.tsx'
export { MissionCreatedCard, MissionSuggestionCard, TaskCard, WithdrawOfferCard } from './cards/chat-cards.tsx'
export { FilePreview, MadeBy, MarkdownView } from './cards/content.tsx'
export { FirstRunNudge, HeaderUtilities, TrialExhaustedBanner } from './cards/chrome.tsx'
export { AiLabelFence, CorePage } from './cards/frame-cards.tsx'
export { BriefCard } from './cards/brief-card.tsx'
export { SuggestionCard } from './cards/suggestion-card.tsx'
export { StatusLabel } from './cards/status-label.tsx'
export { ReadinessList } from './cards/readiness-list.tsx'
export { CalibrationCard } from './cards/calibration-card.tsx'
export { ReplyChips } from './cards/reply-chips.tsx'
export { ReplyExtras, replyWordsAreInExtras } from './cards/reply-extras.tsx'

/**
 * The controls of this area, gathered by host.ts: every click on a card and every MarkdownView's props since the last
 * reset, and (SDK 1.6.0) ReplyExtras' renders and what replyWordsAreInExtras answers and was asked.
 */
export const cardsControls = Object.freeze({ cardActions, markdownViews, ...replyExtrasControls })

/** The cards as a test starts with them: no click, MarkdownView or ReplyExtras kept, and no reply's words in a card. */
export function resetCards(): void {
  resetCardsLog()
  resetReplyExtras()
}

export type { CardAction, CardName } from '../internal/scripted/cards-log.ts'
export type { ReplyWordsAnswer, ReplyWordsAsk } from '../internal/scripted/reply-extras-log.ts'
