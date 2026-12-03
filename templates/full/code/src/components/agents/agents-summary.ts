import type { RosterAgent } from '@automatos/theme-sdk'

/**
 * The Roster's model, worked out as core's Roster works it out (core's components/agents/roster/roster-model.ts and
 * page/cannot-run-model.ts, PRD-291): pure, so the page and a test read the same words and counts.
 *
 * An agent reads one status word: Error while it cannot run (the SDK's `unavailable` says why), else Active for a
 * stored `active`, else Paused for any other stored status (`inactive`, `training`, `paused`). The status pills split
 * the Roster by that word: All, Active, Paused, and Needs attention (the agents that read Error), offered only while
 * its count is above zero.
 *
 * Where it stops short of core, because the SDK's `RosterAgent` has no field for it: core also reads Error for an
 * agent whose model cannot answer (a second read of its own), and its search matches an agent's tools, skills and
 * plugins, where this one matches its tags.
 */

export const AGENTS_ROUTE = '/agents'
/** Core's New agent form, always the host's page (it is not `/agents` itself). */
export const NEW_AGENT_HREF = `${AGENTS_ROUTE}/new`

export type StatusTone = 'active' | 'paused' | 'error'

export interface AgentStatusView {
  readonly word: string
  readonly tone: StatusTone
}

export const STATUS_ACTIVE = 'Active'
export const STATUS_PAUSED = 'Paused'
export const STATUS_ERROR = 'Error'

export const ROSTER_FILTERS = ['all', 'active', 'paused', 'attention'] as const
export type RosterFilter = (typeof ROSTER_FILTERS)[number]
export type RosterCounts = Readonly<Record<RosterFilter, number>>

export const FILTER_LABELS: Readonly<Record<RosterFilter, string>> = {
  all: 'All',
  active: 'Active',
  paused: 'Paused',
  attention: 'Needs attention',
}

/** The tone each pill keeps; "all" keeps every agent. */
const FILTER_TONE: Readonly<Record<Exclude<RosterFilter, 'all'>, StatusTone>> = {
  active: 'active',
  paused: 'paused',
  attention: 'error',
}

export const VIEW_MODES = ['grid', 'list'] as const
export type ViewMode = (typeof VIEW_MODES)[number]

/** The category of an agent that names none. */
const CUSTOM_CATEGORY = 'Custom'

/** One agent's own page: core's `/agents/<id>`, the host's. */
export function agentHref(agent: Pick<RosterAgent, 'id'>): string {
  return `${AGENTS_ROUTE}/${encodeURIComponent(String(agent.id))}`
}

/** Whether the agent cannot run now. */
export function cannotRun(agent: Pick<RosterAgent, 'unavailable'>): boolean {
  return typeof agent.unavailable === 'string' && agent.unavailable.trim() !== ''
}

/** The status word: Error while the agent cannot run; Active for `active`; Paused for anything else stored. */
export function agentStatusOf(agent: Pick<RosterAgent, 'status' | 'unavailable'>): AgentStatusView {
  if (cannotRun(agent)) return { word: STATUS_ERROR, tone: 'error' }
  if (agent.status === 'active') return { word: STATUS_ACTIVE, tone: 'active' }
  return { word: STATUS_PAUSED, tone: 'paused' }
}

export function matchesFilter(agent: RosterAgent, filter: RosterFilter): boolean {
  return filter === 'all' || agentStatusOf(agent).tone === FILTER_TONE[filter]
}

/** How many agents each pill keeps. */
export function rosterCounts(agents: readonly RosterAgent[]): RosterCounts {
  const count = (filter: RosterFilter) => agents.filter((agent) => matchesFilter(agent, filter)).length
  return { all: agents.length, active: count('active'), paused: count('paused'), attention: count('attention') }
}

/** Whether a pill is offered: Needs attention only while some agent needs it. */
export function filterOffered(filter: RosterFilter, counts: RosterCounts): boolean {
  return filter !== 'attention' || counts.attention > 0
}

/** The pill in force: a chosen Needs attention that has fallen to zero shows every agent again. */
export function effectiveFilter(filter: RosterFilter, counts: RosterCounts): RosterFilter {
  return filterOffered(filter, counts) ? filter : 'all'
}

/** An agent's category, as the SDK gives it: its Marketplace category, else its type, else Custom. */
export function categoryOf(agent: Pick<RosterAgent, 'marketplace_category' | 'agent_type'>): string {
  return agent.marketplace_category || agent.agent_type || CUSTOM_CATEGORY
}

/** The words a search matches: the name, the job title, the category and the tags (core's: its capabilities). */
function wordsOf(agent: RosterAgent): string[] {
  return [agent.name, agent.job_title ?? '', categoryOf(agent), ...(agent.tags ?? [])].filter(Boolean)
}

/** Whether the agent matches the search, ignoring case and the spaces around it; an empty search matches all. */
export function matchesQuery(agent: RosterAgent, query: string): boolean {
  const needle = query.trim().toLowerCase()
  return needle === '' || wordsOf(agent).some((word) => word.toLowerCase().includes(needle))
}

/** The agents the Roster draws, in the roster's order: the search and the pill. */
export function visibleAgents(agents: readonly RosterAgent[], query: string, filter: RosterFilter): RosterAgent[] {
  return agents.filter((agent) => matchesFilter(agent, filter) && matchesQuery(agent, query))
}

/** The first sentence of why the agent cannot run, without its full stop; null when it can. */
export function reasonLine(agent: Pick<RosterAgent, 'unavailable'>): string | null {
  const message = agent.unavailable?.trim() ?? ''
  if (message === '') return null
  return message.split('. ')[0].replace(/\.$/, '')
}

/** "Research · Research Analyst", or the category alone without a job title. */
export function roleLine(agent: RosterAgent): string {
  const job = agent.job_title?.trim() ?? ''
  const category = categoryOf(agent)
  return job ? `${category} · ${job}` : category
}

/** What a screen reader hears for an agent's link: the name, the status word and why it cannot run. */
export function cardLabel(agent: RosterAgent): string {
  return [agent.name, agentStatusOf(agent).word, reasonLine(agent)].filter(Boolean).join(', ')
}

/** "1 agent", "4 agents". */
export function agentsCount(count: number): string {
  return `${count} agent${count === 1 ? '' : 's'}`
}

/** A view mode read from the theme's state, grid unless it says list. */
export function viewModeOf(value: unknown): ViewMode {
  return value === 'list' ? 'list' : 'grid'
}
