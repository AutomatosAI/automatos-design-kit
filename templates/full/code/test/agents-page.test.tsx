// The /agents clone on the kit's harness, with nothing of Automatos running: core's page is the Roster alone since
// PRD-291, and so is the clone. It draws the workspace's agents through the SDK's pages/agents area (useAgents), here
// the harness's fixture agents (packages/theme-harness/fixtures/agents), each with core's status word (Error while it
// cannot run, Active, Paused for any other stored status), core's status pills and search, Grid or List, and links to
// the host's own pages: an agent's page at /agents/<id> and the New agent form at /agents/new. No number cards, no
// tabs, no link that still carries ?agent=, ?tab= or ?panel=. It imports nothing of core.
import { readThemeState, type RosterAgent } from '@automatos/theme-sdk'
import { host } from '@automatos/theme-harness/host'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  AGENTS_EYEBROW, AGENTS_HEADING, AgentsPage, LOAD_FAILED, NEW_AGENT, REFRESH, RETRY, VIEWER_CANNOT_CREATE,
} from '../src/components/agents/agents-page.tsx'
import {
  LOADING, NO_AGENTS_TITLE, ROSTER_LABEL, SEARCH_LABEL, STATUS_LABEL, VIEW_KEY, VIEW_LABELS,
} from '../src/components/agents/agents-roster.tsx'

const HARNESS = dirname(createRequire(import.meta.url).resolve('@automatos/theme-harness/package.json'))
const fixture = <T,>(name: string): T => JSON.parse(readFileSync(join(HARNESS, 'fixtures', 'agents', name), 'utf8')) as T
const ROSTER = fixture<RosterAgent[]>('roster.json')
// From the string import.meta.url: under jsdom, a `new URL(..., import.meta.url)` is no file URL fs can read.
const PAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'components', 'agents')
const CORE_IMPORT = /\bfrom\s*['"](?:@\/|next\/)|\bimport\s*\(\s*['"](?:@\/|next\/)/
/** A link that still opens a part of the old page by a parameter. */
const OLD_PARAMS = /[?&](?:agent|agent_id|tab|panel)=/
/** The fixture's four agents, each as its link is read out: the name, the status word, why it cannot run. */
const LABELS = ['Scout, Active', 'Quill, Active', 'Ledger, Paused', 'Patch, Error, No CLI host is online']

function showAgents(agents: readonly RosterAgent[] = ROSTER): void {
  host.setPageQuery('useAgents', { data: agents })
}

/** Each agent's link on the roster, in order. */
function agentLinks(): HTMLElement[] {
  return within(screen.getByRole('region', { name: ROSTER_LABEL })).queryAllByRole('link')
}

/** The names of the agents the roster shows, in order. */
function shownNames(): string[] {
  return agentLinks().map((link) => (link.getAttribute('aria-label') ?? '').split(', ')[0])
}

function pill(name: RegExp): HTMLElement {
  return within(screen.getByRole('group', { name: STATUS_LABEL })).getByRole('button', { name })
}

beforeEach(() => {
  host.reset()
})

describe('the /agents clone', () => {
  it("draws the Roster alone, read through the SDK's useAgents: no number cards, no tabs", () => {
    showAgents()
    render(<AgentsPage />)
    expect(screen.getByRole('heading', { level: 1, name: AGENTS_HEADING })).toBeInTheDocument()
    expect(screen.getByText(`${AGENTS_EYEBROW} · 4 agents`)).toBeInTheDocument()
    expect(shownNames()).toEqual(ROSTER.map((agent) => agent.name))
    expect(new Set(host.pageAsks().map((ask) => ask.hook))).toEqual(new Set(['useAgents']))
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it("says each agent's status as core does: Error with its reason while it cannot run, Active, else Paused", () => {
    showAgents()
    render(<AgentsPage />)
    expect(agentLinks().map((link) => link.getAttribute('aria-label'))).toEqual(LABELS)
    const patch = screen.getByRole('link', { name: LABELS[3] })
    expect(patch).toHaveTextContent('Error')
    expect(patch).toHaveTextContent('No CLI host is online · code')
    expect(screen.getByRole('link', { name: LABELS[2] })).toHaveTextContent('analysis · Finance Assistant')
  })

  it('opens each agent on its own page, and New agent on the New agent form, with no old parameter', () => {
    showAgents()
    render(<AgentsPage />)
    expect(agentLinks().map((link) => link.getAttribute('href'))).toEqual(ROSTER.map((agent) => `/agents/${agent.id}`))
    expect(screen.getByRole('link', { name: NEW_AGENT })).toHaveAttribute('href', '/agents/new')
    const every = screen.getAllByRole('link').map((link) => link.getAttribute('href') ?? '')
    expect(every.filter((href) => OLD_PARAMS.test(href))).toEqual([])
  })

  it('gives a viewer New agent disabled, with the reason, and no link to the form', () => {
    host.setRole({ canEdit: false })
    showAgents()
    render(<AgentsPage />)
    expect(screen.getByRole('button', { name: NEW_AGENT })).toBeDisabled()
    expect(screen.getByRole('button', { name: NEW_AGENT })).toHaveAttribute('title', VIEWER_CANNOT_CREATE)
    expect(screen.queryByRole('link', { name: NEW_AGENT })).toBeNull()
  })

  it('splits the roster by the status pills, with their counts, and searches names, job titles, categories and tags', () => {
    showAgents()
    render(<AgentsPage />)
    const pills = within(screen.getByRole('group', { name: STATUS_LABEL })).getAllByRole('button')
    expect(pills.map((button) => button.textContent)).toEqual(['All 4', 'Active 2', 'Paused 1', 'Needs attention 1'])
    fireEvent.click(pill(/^Active/))
    expect(shownNames()).toEqual(['Scout', 'Quill'])
    fireEvent.click(pill(/^Paused/))
    expect(shownNames()).toEqual(['Ledger'])
    fireEvent.click(pill(/^Needs attention/))
    expect(shownNames()).toEqual(['Patch'])
    fireEvent.click(pill(/^All/))
    fireEvent.change(screen.getByLabelText(SEARCH_LABEL), { target: { value: 'invoice' } })
    expect(shownNames()).toEqual(['Ledger'])
    fireEvent.change(screen.getByLabelText(SEARCH_LABEL), { target: { value: '  WRITER ' } })
    expect(shownNames()).toEqual(['Quill'])
    fireEvent.change(screen.getByLabelText(SEARCH_LABEL), { target: { value: 'no such agent' } })
    expect(shownNames()).toEqual([])
    expect(screen.getByText(NO_AGENTS_TITLE)).toBeInTheDocument()
  })

  it('offers Needs attention only while an agent needs it, and falls back to All once none does', () => {
    showAgents()
    render(<AgentsPage />)
    fireEvent.click(pill(/^Needs attention/))
    act(() => showAgents(ROSTER.map((agent) => ({ ...agent, unavailable: null }))))
    expect(within(screen.getByRole('group', { name: STATUS_LABEL })).queryByRole('button', { name: /^Needs attention/ })).toBeNull()
    expect(pill(/^All/)).toHaveAttribute('aria-pressed', 'true')
    expect(shownNames()).toEqual(ROSTER.map((agent) => agent.name))
  })

  it('draws the agents as cards or as rows, keeping the choice in the theme state for the next visit', () => {
    showAgents()
    const first = render(<AgentsPage />)
    const grid = screen.getByRole('button', { name: VIEW_LABELS.grid.name })
    const list = screen.getByRole('button', { name: VIEW_LABELS.list.name })
    expect([grid.getAttribute('aria-pressed'), list.getAttribute('aria-pressed')]).toEqual(['true', 'false'])
    expect(screen.getByRole('region', { name: ROSTER_LABEL }).querySelector('[data-view]')).toHaveAttribute('data-view', 'grid')
    fireEvent.click(list)
    expect(list).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('region', { name: ROSTER_LABEL }).querySelector('[data-view]')).toHaveAttribute('data-view', 'list')
    expect(agentLinks().map((link) => link.getAttribute('aria-label'))).toEqual(LABELS)
    expect(readThemeState(VIEW_KEY).value).toBe('list')
    first.unmount()
    render(<AgentsPage />)
    expect(screen.getByRole('button', { name: VIEW_LABELS.list.name })).toHaveAttribute('aria-pressed', 'true')
  })

  it('says while the agents load, and when they fail, with a retry that reads them again', () => {
    render(<AgentsPage />)
    expect(screen.getByText(LOADING)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: REFRESH })).toBeDisabled()
    act(() => host.setPageQuery('useAgents', { error: 'The backend is asleep.' }))
    expect(screen.getByRole('alert')).toHaveTextContent(LOAD_FAILED)
    fireEvent.click(screen.getByRole('button', { name: RETRY }))
    expect(host.pageRefetches()).toEqual(['useAgents'])
  })

  it('imports nothing of core', () => {
    const files = readdirSync(PAGE_DIR).filter((name) => /\.tsx?$/.test(name))
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter((name) => CORE_IMPORT.test(readFileSync(join(PAGE_DIR, name), 'utf8')))).toEqual([])
  })
})
