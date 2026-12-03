'use client'

import { HostLink, useAgents, useRole, type RosterAgent } from '@automatos/theme-sdk'

import { AgentRoster } from './agents-roster'
import { agentsCount, NEW_AGENT_HREF } from './agents-summary'
import styles from './agents.module.css'

/**
 * The /agents page, cloned from core's components/agents/studio/agent-management-studio.tsx (theme.json's
 * `clonedFrom` names the file and its sha256 when it was copied) and rewritten on the SDK's `pages/agents` area. Since
 * PRD-291 core's page is the Roster alone, and so is this one: the head with Refresh and New agent, the failed-load
 * notice, then the Roster (search, status pills, Grid or List). Its data is the host's own (useAgents, the core
 * page's cache), and it imports nothing of core. It draws no number cards and no tabs, as core's page draws none.
 *
 * Org Chart (`/agents/org-chart`) and Skills (`/agents/skills`) are pages of their own, reached from the menu's
 * sub-entries, which this theme's frame draws (`engines.sdk` from 1.8.0). They, an agent's page (`/agents/<id>`) and
 * the New agent form (`/agents/new`) are not `/agents` itself, so the host draws its own page for each inside the
 * theme's frame. An old link carrying a parameter core's layout keeps for itself (`tab`, `agent`, `panel`,
 * `agent_id`: theme.json's `keepCorePage`) draws core's page, which sends it on to the new address. When a later host
 * changes the core file, `automatos-theme check` says the clone may miss what the core page has now (`clonedFrom`):
 * read the file again and bring this page up to it.
 */

export const AGENTS_EYEBROW = 'Workforce · Roster'
export const AGENTS_HEADING = 'Agent Management'
export const AGENTS_LEAD = "Your agents, what they're good at, and what they're doing."
export const REFRESH = 'Refresh'
export const NEW_AGENT = 'New agent'
export const VIEWER_CANNOT_CREATE = 'Viewers have read-only access'
export const LOAD_FAILED = "The agents didn't load."
export const RETRY = 'Retry'

const NO_ROSTER: readonly RosterAgent[] = Object.freeze([])

interface HeadActionsProps {
  readonly canEdit: boolean
  readonly refreshDisabled: boolean
  readonly onRefresh: () => void
}

/** Refresh, and New agent: a link to the host's New agent form, or disabled with the reason for a viewer. */
function HeadActions({ canEdit, refreshDisabled, onRefresh }: HeadActionsProps) {
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.button} onClick={onRefresh} disabled={refreshDisabled}>
        {REFRESH}
      </button>
      {canEdit ? (
        <HostLink href={NEW_AGENT_HREF} className={`${styles.button} ${styles.primary}`}>
          {NEW_AGENT}
        </HostLink>
      ) : (
        <button type="button" className={`${styles.button} ${styles.primary}`} disabled title={VIEWER_CANNOT_CREATE}>
          {NEW_AGENT}
        </button>
      )}
    </div>
  )
}

function LoadFailed({ error, onRetry }: { readonly error: string; readonly onRetry: () => void }) {
  return (
    <div className={styles.failed} role="alert">
      <p className={styles.failedText}>
        {LOAD_FAILED} {error}
      </p>
      <button type="button" className={styles.button} onClick={onRetry}>
        {RETRY}
      </button>
    </div>
  )
}

export function AgentsPage() {
  const roster = useAgents()
  const { canEdit } = useRole()
  const agents = roster.data ?? NO_ROSTER
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <p className={styles.eyebrow}>
            {AGENTS_EYEBROW} · {agentsCount(agents.length)}
          </p>
          <h1 className={styles.heading}>{AGENTS_HEADING}</h1>
          <p className={styles.lead}>{AGENTS_LEAD}</p>
        </div>
        <HeadActions
          canEdit={canEdit}
          refreshDisabled={roster.isLoading && roster.error === null}
          onRefresh={roster.refetch}
        />
      </header>
      {roster.error !== null && <LoadFailed error={roster.error} onRetry={roster.refetch} />}
      <AgentRoster agents={agents} loading={roster.isLoading} />
    </div>
  )
}
