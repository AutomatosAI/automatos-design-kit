import { HostLink, useThemeState, type RosterAgent } from '@automatos/theme-sdk'
import { useId, useState } from 'react'

import {
  agentHref, agentStatusOf, cardLabel, effectiveFilter, FILTER_LABELS, filterOffered, reasonLine, roleLine,
  rosterCounts, ROSTER_FILTERS, viewModeOf, visibleAgents, VIEW_MODES,
  type RosterCounts, type RosterFilter, type ViewMode,
} from './agents-summary'
import styles from './agents.module.css'

/**
 * The Roster, as core's Roster draws it (components/agents/agent-roster.tsx and roster/, PRD-291): the search, the
 * status pills and Grid or List, then the agents as cards or rows. Each card or row is one link to the agent's own
 * page (`/agents/<id>`), which is the host's: an agent's page, like the New agent form, is not `/agents` itself, so
 * the host draws it inside the theme's frame. The view chosen is kept through the SDK's storage, as core keeps it.
 */

export const SEARCH_LABEL = 'Search agents'
export const SEARCH_PLACEHOLDER = 'Search agents by name, job title, category or tags…'
export const STATUS_LABEL = 'Status'
export const VIEW_LABEL = 'View'
export const VIEW_LABELS: Readonly<Record<ViewMode, { readonly short: string; readonly name: string }>> = {
  grid: { short: 'Grid', name: 'Grid view' },
  list: { short: 'List', name: 'List view' },
}
export const ROSTER_LABEL = 'Agents'
export const LOADING = 'Loading agents...'
export const NO_AGENTS_TITLE = 'No agents found'
export const NO_AGENTS_BODY = 'Try adjusting your search or create a new agent.'
/** The theme's state key for the view chosen (Grid or List). */
export const VIEW_KEY = 'agents-view'

function createdOn(agent: RosterAgent): string {
  const date = new Date(agent.created_at)
  return `Created: ${Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleDateString()}`
}

function StatusPill({ agent }: { readonly agent: RosterAgent }) {
  const status = agentStatusOf(agent)
  return (
    <span className={styles.status} data-tone={status.tone}>
      <span className={styles.dot} aria-hidden="true" />
      {status.word}
    </span>
  )
}

/** "<why it cannot run> · Category · Job title", the reason in the error colour. */
function Subtitle({ agent }: { readonly agent: RosterAgent }) {
  const reason = reasonLine(agent)
  return (
    <span className={styles.subtitle}>
      {reason && (
        <>
          <span className={styles.reason}>{reason}</span>
          {' · '}
        </>
      )}
      {roleLine(agent)}
    </span>
  )
}

function AgentCard({ agent }: { readonly agent: RosterAgent }) {
  const tags = agent.tags ?? []
  return (
    <li className={styles.item}>
      <HostLink href={agentHref(agent)} className={styles.card} aria-label={cardLabel(agent)} data-agent={agent.id}>
        <div className={styles.cardHead}>
          <h3 className={styles.cardName}>{agent.name}</h3>
          <StatusPill agent={agent} />
        </div>
        <Subtitle agent={agent} />
        {tags.length > 0 && (
          <span className={styles.tags}>
            {tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </span>
        )}
        <span className={styles.created}>{createdOn(agent)}</span>
      </HostLink>
    </li>
  )
}

function AgentRow({ agent }: { readonly agent: RosterAgent }) {
  return (
    <li className={styles.item}>
      <HostLink href={agentHref(agent)} className={styles.row} aria-label={cardLabel(agent)} data-agent={agent.id}>
        <span className={styles.cardHead}>
          <span className={styles.rowName}>{agent.name}</span>
          <StatusPill agent={agent} />
        </span>
        <Subtitle agent={agent} />
      </HostLink>
    </li>
  )
}

interface PillsProps {
  readonly counts: RosterCounts
  readonly value: RosterFilter
  readonly onChange: (filter: RosterFilter) => void
}

/** All, Active, Paused, and Needs attention while its count is above zero, each with its count. */
function StatusPills({ counts, value, onChange }: PillsProps) {
  return (
    <div className={styles.filters} role="group" aria-label={STATUS_LABEL}>
      {ROSTER_FILTERS.filter((filter) => filterOffered(filter, counts)).map((filter) => (
        <button
          key={filter}
          type="button"
          className={styles.filter}
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
        >
          {FILTER_LABELS[filter]} <span className={styles.count}>{counts[filter]}</span>
        </button>
      ))}
    </div>
  )
}

function ViewToggle({ value, onChange }: { readonly value: ViewMode; readonly onChange: (mode: ViewMode) => void }) {
  return (
    <div className={styles.views} role="group" aria-label={VIEW_LABEL}>
      {VIEW_MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          className={styles.view}
          aria-label={VIEW_LABELS[mode].name}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
        >
          {VIEW_LABELS[mode].short}
        </button>
      ))}
    </div>
  )
}

/**
 * The pill in force and each pill's count. A chosen Needs attention whose count falls to zero hands back All and
 * is forgotten, as core's Roster does (React's "adjust state while rendering").
 */
function useRosterFilter(agents: readonly RosterAgent[]): PillsProps {
  const [chosen, setChosen] = useState<RosterFilter>('all')
  const counts = rosterCounts(agents)
  const value = effectiveFilter(chosen, counts)
  if (value !== chosen) setChosen(value)
  return { counts, value, onChange: setChosen }
}

/**
 * Grid or List, kept in the theme's state as core keeps it per browser. The choice holds on the page whatever the
 * write answers: where the host can't keep it (`persisted` false, or not ready), it lasts until the page is left.
 */
function useViewMode(): readonly [ViewMode, (mode: ViewMode) => void] {
  const kept = useThemeState(VIEW_KEY)
  const [chosen, setChosen] = useState<ViewMode | null>(null)
  const choose = (mode: ViewMode): void => {
    setChosen(mode)
    kept.set(mode)
  }
  return [chosen ?? viewModeOf(kept.value), choose]
}

function Empty() {
  return (
    <div className={styles.empty}>
      <h3 className={styles.emptyTitle}>{NO_AGENTS_TITLE}</h3>
      <p className={styles.note}>{NO_AGENTS_BODY}</p>
    </div>
  )
}

function Agents({ agents, view }: { readonly agents: readonly RosterAgent[]; readonly view: ViewMode }) {
  if (agents.length === 0) return <Empty />
  const Entry = view === 'list' ? AgentRow : AgentCard
  return (
    <ul className={view === 'list' ? styles.rows : styles.cards} data-view={view}>
      {agents.map((agent) => (
        <Entry key={agent.id} agent={agent} />
      ))}
    </ul>
  )
}

export function AgentRoster({ agents, loading }: { readonly agents: readonly RosterAgent[]; readonly loading: boolean }) {
  const searchId = useId()
  const [term, setTerm] = useState('')
  const pills = useRosterFilter(agents)
  const [view, setView] = useViewMode()
  return (
    <section className={styles.roster} aria-label={ROSTER_LABEL} aria-busy={loading ? true : undefined}>
      <div className={styles.toolbar}>
        <label htmlFor={searchId} className={styles.hidden}>
          {SEARCH_LABEL}
        </label>
        <input
          id={searchId}
          type="search"
          className={styles.search}
          value={term}
          placeholder={SEARCH_PLACEHOLDER}
          onChange={(event) => setTerm(event.target.value)}
        />
        <StatusPills {...pills} />
        <ViewToggle value={view} onChange={setView} />
      </div>
      {loading ? <p className={styles.note}>{LOADING}</p> : <Agents agents={visibleAgents(agents, term, pills.value)} view={view} />}
    </section>
  )
}
