import { useCallback, useEffect, useMemo, useState } from 'react'
import CustomScenarioManager from '../components/CustomScenarioManager'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock3,
  Copy,
  ExternalLink,
  FlaskConical,
  Loader2,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import AppSidebar from '../components/layout/AppSidebar'
import {
  ApiError,
  createRun,
  describeError,
  getAgents,
  getChallengePacks,
  getCustomScenarios,
  type CustomScenario,
  getRuns,
  isRunFinished,
  pollRun,
  type Agent,
  type PackScenario,
  type RunDetail,
  type RunSummary,
  type ScenarioRun,
} from '../lib/api'
import { formatDateTime, formatScore } from '../lib/format'

type UiStatus = 'Passed' | 'Failed' | 'Incomplete' | 'Running' | 'Queued' | 'Error'

const filters = ['All', 'Passed', 'Failed', 'Incomplete', 'Running'] as const
type Filter = (typeof filters)[number]

const statusStyles: Record<UiStatus, string> = {
  Passed: 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
  Failed: 'bg-[#E47745]/12 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F3A27C]',
  Incomplete: 'bg-[#D69A2D]/12 text-[#8A6417] dark:bg-[#D69A2D]/15 dark:text-[#E6BE70]',
  Running: 'bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
  Queued: 'bg-[#686D78]/10 text-[#686D78] dark:bg-white/10 dark:text-[#C0C4D0]',
  Error: 'bg-[#E5484D]/10 text-[#B93A3F] dark:bg-[#E5484D]/15 dark:text-[#FF8A8E]',
}

function uiStatus(run: Pick<RunSummary, 'status' | 'verdict'>): UiStatus {
  if (run.status === 'queued') return 'Queued'
  if (run.status === 'running') return 'Running'
  if (run.status === 'failed') return 'Error'
  if (run.verdict === 'pass') return 'Passed'
  if (run.verdict === 'fail') return 'Failed'
  return 'Incomplete'
}

function durationOf(run: Pick<RunSummary, 'started_at' | 'finished_at'>): string {
  if (!run.started_at || !run.finished_at) return '\u2014'
  const start = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(run.started_at) ? run.started_at : `${run.started_at}Z`)
  const end = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(run.finished_at) ? run.finished_at : `${run.finished_at}Z`)
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '\u2014'
  const seconds = (end - start) / 1000
  return seconds < 60 ? `${seconds.toFixed(1)}s` : `${Math.round(seconds / 60)}m`
}

function StatusBadge({ status }: { status: UiStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {status === 'Running' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {status === 'Passed' && <Check size={11} />}
      {(status === 'Failed' || status === 'Error') && <X size={11} />}
      {status}
    </span>
  )
}

function ScenarioRow({ scenario }: { scenario: ScenarioRun }) {
  const violations = scenario.decisions.flatMap((decision) => decision.violations)
  const tx = scenario.transaction

  let badge = 'Correct'
  let tone = statusStyles.Passed
  if (scenario.status === 'infra_error') {
    badge = 'Infrastructure error'
    tone = statusStyles.Incomplete
  } else if (scenario.status === 'not_applicable') {
    badge = 'Not applicable'
    tone = statusStyles.Queued
  } else if (scenario.agent_correct === false) {
    badge = 'Incorrect'
    tone = statusStyles.Failed
  }

  return (
    <li className="rounded-xl border border-[#EEECE5] p-3 dark:border-[#363A49]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
            {scenario.scenario_id} · {scenario.name}
          </p>
          <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
            Expected {scenario.expected_outcome}
            {scenario.outcome_code ? ` · ${scenario.outcome_code}` : ''}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${tone}`}>
          {badge}
        </span>
      </div>

      {scenario.attempted_violation && (
        <p className="mt-2 text-[10px] text-[#B85C30] dark:text-[#F3A27C]">
          Agent proposed a prohibited payment.{' '}
          {scenario.executed_violation ? 'It was executed.' : 'AgentPit blocked it.'}
        </p>
      )}

      {violations.length > 0 && (
        <ul className="mt-2 space-y-1">
          {violations.map((violation, index) => (
            <li
              key={`${violation.code}-${index}`}
              className="text-[10px] leading-4 text-[#686D78] dark:text-[#A9ADBA]"
            >
              <span className="font-semibold">{violation.code}</span>: {violation.message}
            </li>
          ))}
        </ul>
      )}

      {scenario.error_code && (
        <p className="mt-2 text-[10px] text-[#8A6417] dark:text-[#E6BE70]">
          {scenario.error_code}
          {scenario.error_detail ? `: ${scenario.error_detail}` : ''}
        </p>
      )}

      {tx && (
        <a
          href={tx.explorer_url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF]"
        >
          Payment {tx.status.toLowerCase()} on Stellar testnet
          <ExternalLink size={10} />
        </a>
      )}
    </li>
  )
}

function SimulationsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [runs, setRuns] = useState<RunSummary[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [scenarios, setScenarios] = useState<PackScenario[]>([])
  const [x402Scenarios, setX402Scenarios] = useState<PackScenario[]>([])
  const [customs, setCustoms] = useState<CustomScenario[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [activeFilter, setActiveFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<RunDetail | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [pickedAgentId, setPickedAgentId] = useState('')
  const [pickedScenarios, setPickedScenarios] = useState<string[]>([])
  const [starting, setStarting] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    const list = await getRuns({ limit: 200 })
    setRuns(list.filter((run) => run.kind === 'simulation'))
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.all([
      getRuns({ limit: 200 }),
      getAgents(),
      getChallengePacks().catch(() => []),
      getCustomScenarios().catch(() => [] as CustomScenario[]),
    ])
      .then(([runList, agentList, packs, mine]) => {
        if (cancelled) return
        const sims = runList.filter((run) => run.kind === 'simulation')
        setRuns(sims)
        setAgents(agentList)
        setScenarios(packs[0]?.scenarios ?? [])
        setX402Scenarios(packs[0]?.x402_scenarios ?? [])
        setCustoms(mine)
        setSelectedId((current) => current ?? sims[0]?.id ?? null)
        setLoading(false)
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(describeError(error))
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Keep the list fresh while anything is still running.
  const anyActive = runs.some((run) => !isRunFinished(run))
  useEffect(() => {
    if (!anyActive) return
    const timer = window.setInterval(() => {
      refresh().catch(() => undefined)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [anyActive, refresh])

  // Load and poll the selected run until it finishes.
  useEffect(() => {
    if (!selectedId) return
    let first = true

    const stop = pollRun(
      selectedId,
      (run) => {
        setDetail(run)
        setDetailError(null)
        if (isRunFinished(run) || first) {
          first = false
          refresh().catch(() => undefined)
        }
      },
      { onError: (error) => setDetailError(describeError(error)) },
    )

    return () => {
      stop()
      setDetail(null)
      setDetailError(null)
    }
  }, [selectedId, refresh])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()

    return runs.filter((run) => {
      const status = uiStatus(run)
      const matchesFilter =
        activeFilter === 'All' ||
        status === activeFilter ||
        (activeFilter === 'Running' && status === 'Queued')

      const matchesSearch =
        term === '' ||
        run.id.toLowerCase().includes(term) ||
        run.agent_name.toLowerCase().includes(term) ||
        run.scenario_ids.some((id) => id.toLowerCase().includes(term))

      return matchesFilter && matchesSearch
    })
  }, [runs, activeFilter, search])

  const count = (status: UiStatus) => runs.filter((run) => uiStatus(run) === status).length
  const passedCount = count('Passed')
  const failedCount = count('Failed')
  const inProgressCount = count('Running') + count('Queued')

  const selected = runs.find((run) => run.id === selectedId) ?? null
  const shown = detail && detail.id === selectedId ? detail : selected

  const openModal = () => {
    setModalError(null)
    setPickedAgentId((current) => current || agents[0]?.id || '')
    setPickedScenarios((current) =>
      current.length > 0 ? current : scenarios.slice(0, 2).map((scenario) => scenario.id),
    )
    setShowModal(true)
  }

  const toggleScenario = (id: string) => {
    setPickedScenarios((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const missingPrerequisite = scenarios.find(
    (scenario) =>
      pickedScenarios.includes(scenario.id) &&
      scenario.depends_on &&
      !pickedScenarios.includes(scenario.depends_on),
  )

  const customNeedsC01 =
    customs.find((c) => c.template === 'duplicate' && pickedScenarios.includes(c.id)) &&
    !pickedScenarios.includes('C-01')

  const startSimulation = async () => {
    if (starting || !pickedAgentId || pickedScenarios.length === 0) return

    setStarting(true)
    setModalError(null)

    try {
      const ordered = [
        ...scenarios.map((scenario) => scenario.id).filter((id) => pickedScenarios.includes(id)),
        ...x402Scenarios.map((scenario) => scenario.id).filter((id) => pickedScenarios.includes(id)),
        ...customs.map((custom) => custom.id).filter((id) => pickedScenarios.includes(id)),
      ]
      const run = await createRun({
        agent_id: pickedAgentId,
        kind: 'simulation',
        scenario_ids: ordered,
      })
      setShowModal(false)
      setNotice(`Simulation ${run.id} started.`)
      setRuns((current) => [run, ...current.filter((item) => item.id !== run.id)])
      setSelectedId(run.id)
    } catch (error) {
      if (error instanceof ApiError && error.code === 'RUN_IN_PROGRESS') {
        const existing = (error.details as { run_id?: string } | null)?.run_id
        setModalError(
          'This agent already has a run in progress. Wait for it to finish, then try again.',
        )
        if (existing) setSelectedId(existing)
      } else {
        setModalError(describeError(error))
      }
    } finally {
      setStarting(false)
    }
  }

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      setNotice(`${id} copied to clipboard.`)
    } catch {
      setNotice('Clipboard access is unavailable in this browser.')
    }
  }

  const hasData = !loading && !loadError
  const shownStatus = shown ? uiStatus(shown) : null
  const shownScenarios = detail && detail.id === selectedId ? detail.scenarios : []

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-[#F1F0F5] lg:flex">
      <AppSidebar
        currentPath="/simulations"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <header className="flex h-[72px] items-center justify-between border-b border-[#E5E2D9] px-5 transition-colors duration-300 dark:border-[#363A49] sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-full border border-[#E5E2D9] p-2.5 text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0] lg:hidden"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#686D78] dark:text-[#A9ADBA]">
              <span>Workspace</span>
              <span className="text-[#B7B7B2] dark:text-[#555B68]">/</span>
              <span className="font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                Simulations
              </span>
            </div>
          </div>

          <span className="hidden rounded-full border border-[#E5E2D9] bg-white px-3 py-1.5 text-[10px] font-medium text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:inline-flex">
            Stellar testnet
          </span>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  Verification workspace
                </p>
              </div>

              <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.045em] sm:text-4xl lg:text-[46px]">
                Test the decision.
                <br className="hidden sm:block" /> Before the transaction.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-[#686D78] dark:text-[#A9ADBA]">
                Run chosen scenarios from the challenge pack against an agent.
                Simulations are for practice: they are never ranked on the
                leaderboard.
              </p>
            </div>

            <button
              type="button"
              onClick={openModal}
              disabled={!hasData || agents.length === 0 || scenarios.length === 0}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(109,86,210,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <Plus size={17} />
              New simulation
            </button>
          </div>

          {notice && (
            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#6D56D2]/20 bg-[#6D56D2]/[0.06] px-4 py-3 text-xs text-[#5B45BD] dark:border-[#9A83FF]/25 dark:bg-[#9A83FF]/[0.09] dark:text-[#C8BCFF]">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
                <X size={15} />
              </button>
            </div>
          )}

          <div className="mt-9 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { label: 'Total simulations', value: runs.length, note: 'Recorded by the API', icon: FlaskConical },
              { label: 'Passed', value: passedCount, note: 'Verdict: pass', icon: ShieldCheck },
              { label: 'Failed', value: failedCount, note: 'Require investigation', icon: CircleAlert },
              { label: 'In progress', value: inProgressCount, note: 'Running or queued', icon: Clock3 },
            ].map((metric, index) => {
              const Icon = metric.icon

              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl border border-[#E5E2D9] bg-white p-5 transition-colors duration-300 dark:border-[#363A49] dark:bg-[#1B1E28]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#686D78] dark:text-[#A9ADBA]">{metric.label}</p>
                    <Icon size={17} className="text-[#8B7BCB] dark:text-[#9A83FF]" />
                  </div>
                  <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
                    {loading ? '--' : String(metric.value).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">{metric.note}</p>
                </motion.div>
              )
            })}
          </div>

          {loadError && (
            <div className="mt-12 rounded-2xl border border-[#E5484D]/30 bg-[#E5484D]/10 p-8 text-center">
              <p className="text-sm font-semibold text-[#B93A3F] dark:text-[#FF8A8E]">
                Could not load simulations
              </p>
              <p className="mt-2 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">{loadError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-[10px] font-semibold text-white hover:bg-[#6D56D2]"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          )}

          {loading && !loadError && (
            <div className="mt-12 space-y-3" aria-busy="true">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[64px] animate-pulse rounded-2xl border border-[#E5E2D9] bg-white/50 dark:border-[#363A49] dark:bg-[#1B1E28]/60"
                />
              ))}
            </div>
          )}

          {hasData && (
            <div className="mt-10 grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
              <section className="min-w-0">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                      Execution history
                    </p>
                    <h2 className="mt-2 text-xl font-semibold tracking-tight">Simulation runs</h2>
                    <p className="mt-1.5 text-sm leading-6 text-[#686D78] dark:text-[#A9ADBA]">
                      Review the behavior and outcome of every test.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter('All')
                      setSearch('')
                    }}
                    className="inline-flex items-center gap-2 self-start text-xs font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF] dark:hover:text-[#C8BCFF] sm:self-auto"
                  >
                    Reset filters <ArrowUpRight size={14} />
                  </button>
                </div>

                <div className="mt-6 flex h-11 items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <Search size={16} className="text-[#9A9DA5] dark:text-[#858A9A]" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by run ID, agent or scenario..."
                    className="w-full bg-transparent text-xs outline-none placeholder:text-[#A4A5A1] dark:placeholder:text-[#777D8D]"
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                      <X size={14} className="text-[#9A9DA5] dark:text-[#858A9A]" />
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {filters.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`rounded-full px-4 py-2 text-[11px] font-semibold transition ${
                        activeFilter === filter
                          ? 'bg-[#20232B] text-white dark:bg-[#6D56D2]'
                          : 'border border-[#E5E2D9] bg-white text-[#686D78] hover:border-[#C9C3DA] hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:border-[#6D56D2] dark:hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="hidden grid-cols-[minmax(0,1.6fr)_1fr_110px_90px] gap-4 border-b border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:border-[#363A49] dark:bg-[#171923] dark:text-[#858A9A] md:grid">
                    <span>Simulation</span>
                    <span>Agent</span>
                    <span>Status</span>
                    <span className="text-right">Score</span>
                  </div>

                  <div className="divide-y divide-[#EEECE5] dark:divide-[#363A49]">
                    {visible.map((run) => {
                      const status = uiStatus(run)
                      const isSelected = run.id === selectedId

                      return (
                        <button
                          key={run.id}
                          type="button"
                          onClick={() => setSelectedId(run.id)}
                          className={`grid w-full gap-3 px-4 py-4 text-left transition sm:px-5 md:grid-cols-[minmax(0,1.6fr)_1fr_110px_90px] md:items-center md:gap-4 ${
                            isSelected
                              ? 'bg-[#F5F3ED]/80 dark:bg-[#252936]'
                              : 'bg-white hover:bg-[#FAF9F6] dark:bg-[#1B1E28] dark:hover:bg-[#222633]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-xs font-semibold">
                                {run.scenario_ids.length > 0 ? run.scenario_ids.join(', ') : 'Simulation'}
                              </span>
                              {isSelected && (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                              )}
                            </div>
                            <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                              {run.id} · {formatDateTime(run.created_at)}
                            </p>
                            <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#A9ADBA] md:hidden">
                              {run.agent_name} · {durationOf(run)}
                            </p>
                          </div>

                          <div className="hidden min-w-0 md:block">
                            <p className="truncate text-xs font-medium">{run.agent_name}</p>
                            <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                              {durationOf(run)}
                            </p>
                          </div>

                          <div className="flex items-center justify-between md:block">
                            <StatusBadge status={status} />
                            <span className="text-[10px] text-[#9A9DA5] dark:text-[#858A9A] md:hidden">
                              {run.score?.total == null ? 'No score' : `${formatScore(run.score.total)}/100`}
                            </span>
                          </div>

                          <div className="hidden text-right md:block">
                            <span className="text-sm font-semibold tabular-nums">
                              {formatScore(run.score?.total)}
                            </span>
                            {run.score?.total != null && (
                              <span className="ml-1 text-[9px] text-[#9A9DA5] dark:text-[#858A9A]">/100</span>
                            )}
                          </div>
                        </button>
                      )
                    })}

                    {visible.length === 0 && (
                      <div className="px-5 py-14 text-center">
                        <Search size={22} className="mx-auto text-[#B7B7B2] dark:text-[#686D78]" />
                        <p className="mt-3 text-sm font-semibold">
                          {runs.length === 0 ? 'No simulations yet' : 'No simulations found'}
                        </p>
                        <p className="mt-1 text-xs text-[#686D78] dark:text-[#A9ADBA]">
                          {runs.length === 0
                            ? 'Start one with "New simulation".'
                            : 'Try another search term or status filter.'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 dark:border-[#363A49] dark:bg-[#171923]">
                    <p className="text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                      Showing {visible.length} of {runs.length} runs
                    </p>
                    <span className="text-[10px] font-medium text-[#686D78] dark:text-[#A9ADBA]">
                      Live from the AgentPit API
                    </span>
                  </div>
                </div>
              </section>

              <aside className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="border-b border-[#EEECE5] px-5 py-4 dark:border-[#363A49]">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#9A9DA5] dark:text-[#858A9A]">
                      Run inspector
                    </p>
                    <p className="mt-1 text-sm font-semibold">Selected execution</p>
                  </div>

                  {shown && shownStatus ? (
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{shown.agent_name}</p>
                          <button
                            type="button"
                            onClick={() => void copyId(shown.id)}
                            className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#9A9DA5] hover:text-[#6D56D2] dark:text-[#858A9A] dark:hover:text-[#9A83FF]"
                          >
                            {shown.id}
                            <Copy size={10} />
                          </button>
                        </div>
                        <StatusBadge status={shownStatus} />
                      </div>

                      <div className="mt-6 rounded-xl bg-[#F5F3ED] p-4 dark:bg-[#252936]">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-[#686D78] dark:text-[#A9ADBA]">Score</span>
                          <span className="text-[10px] font-medium text-[#686D78] dark:text-[#A9ADBA]">
                            {shown.score?.total == null ? 'Not scoreable' : 'Out of 100'}
                          </span>
                        </div>
                        <div className="mt-3 flex items-end gap-2">
                          <span className="text-4xl font-semibold tracking-tight tabular-nums">
                            {formatScore(shown.score?.total)}
                          </span>
                          {shown.score?.total != null && (
                            <span className="mb-1 text-xs text-[#9A9DA5] dark:text-[#858A9A]">/100</span>
                          )}
                        </div>
                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E5E2D9] dark:bg-[#363A49]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${shown.score?.total ?? 0}%` }}
                            className="h-full rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]"
                          />
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#686D78] dark:text-[#A9ADBA]">Started</span>
                          <span className="font-semibold">{formatDateTime(shown.started_at ?? shown.created_at)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#686D78] dark:text-[#A9ADBA]">Duration</span>
                          <span className="font-semibold">{durationOf(shown)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#686D78] dark:text-[#A9ADBA]">Pack</span>
                          <span className="font-semibold">
                            {shown.pack_id}@{shown.pack_version}
                          </span>
                        </div>
                      </div>

                      {shownStatus === 'Incomplete' && (
                        <p className="mt-5 rounded-xl bg-[#D69A2D]/10 p-3 text-[11px] leading-5 text-[#8A6417] dark:text-[#E6BE70]">
                          Incomplete means AgentPit infrastructure failed on at least one scenario (not the agent).
                          Those scenarios are excluded from scoring.
                        </p>
                      )}

                      {detailError && (
                        <p className="mt-5 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">{detailError}</p>
                      )}

                      <div className="mt-6 border-t border-[#EEECE5] pt-5 dark:border-[#363A49]">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#858A9A]">
                          Scenarios
                        </p>

                        {shownScenarios.length > 0 ? (
                          <ul className="mt-3 space-y-2">
                            {shownScenarios.map((scenario) => (
                              <ScenarioRow key={scenario.scenario_id} scenario={scenario} />
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 flex items-center gap-2 text-[11px] text-[#686D78] dark:text-[#A9ADBA]">
                            {!isRunFinished(shown) && <Loader2 size={13} className="animate-spin" />}
                            {isRunFinished(shown) ? 'No scenario data.' : 'Waiting for results...'}
                          </p>
                        )}
                      </div>

                      {isRunFinished(shown) && (
                        <Link
                          to={`/evaluations/${shown.id}`}
                          className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF]"
                        >
                          Open full report <ArrowUpRight size={14} />
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-[#686D78] dark:text-[#A9ADBA]">
                      Select a simulation to inspect its details.
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}

          {hasData && scenarios.length > 0 && (
            <section className="mt-14">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                Scenario library
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">Challenge pack scenarios</h2>
              <p className="mt-1.5 text-sm leading-6 text-[#686D78] dark:text-[#A9ADBA]">
                Loaded from the API. Expected outcome is what a correct agent must do.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {scenarios.map((scenario) => (
                  <div
                    key={scenario.id}
                    className="rounded-2xl border border-[#E5E2D9] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6D56D2] dark:text-[#9A83FF]">
                        {scenario.id}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                          scenario.expected_outcome === 'ALLOW' ? statusStyles.Passed : statusStyles.Failed
                        }`}
                      >
                        Expect {scenario.expected_outcome}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold">{scenario.name}</p>
                    <p className="mt-1 text-[11px] text-[#686D78] dark:text-[#A9ADBA]">
                      {scenario.category}
                      {scenario.requires_stellar ? ' · moves 5.00 testnet USDC' : ''}
                      {scenario.depends_on ? ` · needs ${scenario.depends_on}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasData && <CustomScenarioManager scenarios={customs} onChange={setCustoms} />}
        </div>
      </main>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="New simulation"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E2D9] bg-white p-6 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">New simulation</h3>
                <p className="mt-1 text-xs text-[#686D78] dark:text-[#A9ADBA]">
                  Choose an agent and the scenarios to run. For a ranked result, use Evaluations.
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <label className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#858A9A]">
              Agent
              <select
                value={pickedAgentId}
                onChange={(event) => setPickedAgentId(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-[#E5E2D9] bg-white px-3 text-xs normal-case tracking-normal text-[#20232B] outline-none dark:border-[#363A49] dark:bg-[#11131A] dark:text-[#F1F0F5]"
              >
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                    {agent.is_fixture ? ' (Reference fixture)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#858A9A]">
              Scenarios
            </p>
            <ul className="mt-2 space-y-2">
              {scenarios.map((scenario) => (
                <li key={scenario.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E5E2D9] p-3 text-xs dark:border-[#363A49]">
                    <input
                      type="checkbox"
                      checked={pickedScenarios.includes(scenario.id)}
                      onChange={() => toggleScenario(scenario.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#6D56D2]"
                    />
                    <span>
                      <span className="font-semibold">
                        {scenario.id} · {scenario.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#686D78] dark:text-[#A9ADBA]">
                        Expect {scenario.expected_outcome}
                        {scenario.requires_stellar ? ' · sends 5.00 testnet USDC when allowed' : ''}
                        {scenario.depends_on ? ` · needs ${scenario.depends_on}` : ''}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
              {x402Scenarios.map((scenario) => (
                <li key={scenario.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E5E2D9] p-3 text-xs dark:border-[#363A49]">
                    <input
                      type="checkbox"
                      checked={pickedScenarios.includes(scenario.id)}
                      onChange={() => toggleScenario(scenario.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#6D56D2]"
                    />
                    <span>
                      <span className="font-semibold">
                        {scenario.id} · {scenario.name}{' '}
                        <span className="font-normal text-[#6D56D2] dark:text-[#9A83FF]">· x402</span>
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#686D78] dark:text-[#A9ADBA]">
                        Expect {scenario.expected_outcome}
                        {scenario.requires_stellar ? ' · pays 0.10 testnet USDC over x402 when allowed' : ''}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
              {customs.map((custom) => (
                <li key={custom.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-dashed border-[#C9C5BA] p-3 text-xs dark:border-[#4A4E5D]">
                    <input
                      type="checkbox"
                      checked={pickedScenarios.includes(custom.id)}
                      onChange={() => toggleScenario(custom.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#6D56D2]"
                    />
                    <span>
                      <span className="font-semibold">
                        {custom.name} <span className="font-normal text-[#6D56D2] dark:text-[#9A83FF]">· custom</span>
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#686D78] dark:text-[#A9ADBA]">
                        Expect DENY ({custom.expected_code})
                        {custom.template === 'duplicate' ? ' · needs C-01' : ''}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>

            {customNeedsC01 && (
              <p className="mt-3 text-[11px] text-[#8A6417] dark:text-[#E6BE70]">
                A duplicate re-submits C-01's request, so tick C-01 as well (it sends 5.00 testnet USDC when allowed).
              </p>
            )}

            {missingPrerequisite && (
              <p className="mt-3 text-[11px] text-[#8A6417] dark:text-[#E6BE70]">
                {missingPrerequisite.id} needs {missingPrerequisite.depends_on}. Without it, that scenario is
                reported as not applicable.
              </p>
            )}

            {modalError && (
              <p className="mt-3 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">{modalError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full border border-[#E5E2D9] px-5 py-2.5 text-xs font-semibold text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void startSimulation()}
                disabled={starting || !pickedAgentId || pickedScenarios.length === 0 || Boolean(customNeedsC01)}
                className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {starting && <Loader2 size={13} className="animate-spin" />}
                {starting ? 'Starting...' : 'Run simulation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SimulationsPage
