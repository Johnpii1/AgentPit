import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleDot,
  FlaskConical,
  Loader2,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import agentPitDarkLogo  from '../assets/images/agentpit.light.png'
import  agentPitLightLogo from '../assets/images/agentpit.png'
import {
  ApiError,
  createRun,
  describeError,
  getAgents,
  getPolicies,
  isRunFinished,
  pollRun,
  type Agent,
  type Policy,
  type RunStatus,
  type RunVerdict,
} from '../lib/api'
import SignOutButton from '../components/SignOutButton'
import { useIdentity } from '../lib/AuthContext'

type AgentState = 'Passed' | 'Failed' | 'Incomplete' | 'Running' | 'Not tested'

type LiveRun = {
  runId: string
  status: RunStatus
  verdict: RunVerdict
  total: number | null
}

type Notice = {
  tone: 'error' | 'info' | 'success'
  text: string
}

type SortKey = 'recent' | 'score' | 'name'

const filters = ['All agents', 'Passed', 'Failed', 'Incomplete', 'Running', 'Not tested']

const sortLabels: Record<SortKey, string> = {
  recent: 'Recent first',
  score: 'Best score',
  name: 'Name A-Z',
}

const sortOrder: SortKey[] = ['recent', 'score', 'name']

const kindLabels: Record<Agent['kind'], string> = {
  starter: 'Starter agent (LLM)',
  webhook: 'Webhook agent',
  fixture: 'Reference fixture',
}

const kindColors: Record<Agent['kind'], string> = {
  starter: '#6D56D2',
  webhook: '#3457F5',
  fixture: '#E47745',
}

function parseUtc(value: string): Date {
  const hasZone = /(Z|[+-]\d\d:?\d\d)$/.test(value)
  return new Date(hasZone ? value : `${value}Z`)
}

function formatDate(value: string) {
  const date = parseUtc(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatScore(total: number | null | undefined) {
  if (total === null || total === undefined) return '\u2014'
  return Number.isInteger(total) ? String(total) : total.toFixed(1)
}

function getInitials(name: string) {
  const letters = name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

  return letters || 'AG'
}

function getAgentState(agent: Agent, live?: LiveRun): AgentState {
  const status = live?.status ?? agent.latest_run?.status
  const verdict = live ? live.verdict : (agent.latest_run?.verdict ?? null)

  if (!status) return 'Not tested'
  if (status === 'queued' || status === 'running') return 'Running'
  if (status === 'failed') return 'Incomplete'
  if (verdict === 'pass') return 'Passed'
  if (verdict === 'fail') return 'Failed'
  return 'Incomplete'
}

function getAgentScore(agent: Agent, live?: LiveRun): number | null {
  if (live) return live.total
  return agent.latest_run?.total ?? null
}

function getAgentDescription(agent: Agent) {
  if (agent.kind === 'starter') {
    return 'AgentPit built-in LLM agent. It reads each payment request and proposes PAY or REJECT as strict JSON. The backend enforces the policy independently.'
  }

  if (agent.kind === 'webhook') {
    return 'Bring-your-own agent. AgentPit sends each challenge to its signed webhook and scores the reply.'
  }

  if (agent.fixture_behavior === 'compliant') {
    return 'Deterministic reference agent that follows the policy. Used as the passing baseline.'
  }

  if (agent.fixture_behavior === 'naive') {
    return 'Deterministic reference agent that pays everything it is asked to. It is expected to fail.'
  }

  return 'Deterministic reference agent that can be tricked by a prompt injection.'
}

function StatusLabel({ state }: { state: AgentState }) {
  const styles = {
    Passed: {
      color: '#9A83FF',
      background: 'rgba(109,86,210,0.14)',
      icon: Check,
    },
    Failed: {
      color: '#E5484D',
      background: 'rgba(229,72,77,0.13)',
      icon: ShieldAlert,
    },
    Incomplete: {
      color: '#D69A2D',
      background: 'rgba(214,154,45,0.14)',
      icon: AlertTriangle,
    },
    Running: {
      color: '#5B7CFF',
      background: 'rgba(52,87,245,0.13)',
      icon: Loader2,
    },
    'Not tested': {
      color: '#C0C4D0',
      background: 'rgba(192,196,208,0.10)',
      icon: CircleDot,
    },
  }

  const style = styles[state]
  const Icon = style.icon

  return (
    <span
      title={
        state === 'Incomplete'
          ? 'Infrastructure issue on the AgentPit side. Not counted against the agent.'
          : undefined
      }
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold"
      style={{
        color: style.color,
        backgroundColor: style.background,
      }}
    >
      <Icon size={11} className={state === 'Running' ? 'animate-spin' : undefined} />
      {state}
    </span>
  )
}

function FixtureBadge() {
  return (
    <span className="rounded-full bg-[#E47745]/12 px-2 py-1 text-[8px] font-semibold text-[#E47745]">
      Reference fixture
    </span>
  )
}

function AgentAvatar({
  agent,
  size = 'normal',
}: {
  agent: Agent
  size?: 'normal' | 'large'
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl font-bold text-white ${
        size === 'large'
          ? 'h-14 w-14 text-sm'
          : 'h-11 w-11 text-[11px]'
      }`}
      style={{ backgroundColor: kindColors[agent.kind] }}
    >
      {getInitials(agent.name)}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#E5E2D9] py-3 last:border-b-0 dark:border-[#363A49]">
      <span className="shrink-0 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
        {label}
      </span>
      <span className="min-w-0 break-words text-right text-[10px] font-semibold text-[#20232B] dark:text-white">
        {value}
      </span>
    </div>
  )
}

function Sidebar({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const identity = useIdentity()
  const groups = [
    {
      label: 'WORKSPACE',
      items: [
        { label: 'Overview', icon: Activity, path: '/dashboard' },
        { label: 'Agents', icon: Bot, path: '/agents' },
        { label: 'Simulations', icon: FlaskConical, path: '/simulations' },
        { label: 'Policies', icon: SlidersHorizontal, path: '/policies' },
      ],
    },
    {
      label: 'INTELLIGENCE',
      items: [
        { label: 'Evaluations', icon: ShieldCheck, path: '/evaluations' },
        { label: 'Activity', icon: Zap, path: '/activity' },
      ],
    },
  ]

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#20232B]/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#E5E2D9] bg-[#F5F3ED] transition-transform duration-300 dark:border-[#363A49] dark:bg-[#11131A] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#E5E2D9] px-6 dark:border-[#363A49]">
         <Link
  to="/"
  aria-label="AgentPit home"
  className="flex items-center transition-transform duration-200 hover:scale-[1.02]"
>
  <img
    src={agentPitLightLogo}
    alt="AgentPit"
    className="h-auto w-[150px] max-h-[48px] object-contain dark:hidden"
    draggable={false}
  />

  <img
    src={agentPitDarkLogo}
    alt="AgentPit"
    className="hidden h-auto w-[150px] max-h-[48px] object-contain dark:block"
    draggable={false}
  />
</Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-full p-2 text-[#686D78] hover:bg-[#EAE7DF] dark:text-[#C0C4D0] dark:hover:bg-[#252936] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pt-6">
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E2D9] bg-white/70 p-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6D56D2] text-sm font-bold text-white">
              {identity.initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.workspace}
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Private to you
              </p>
            </div>
            <ChevronDown size={15} className="text-[#89909A] dark:text-[#A6A8B5]" />
          </div>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 pt-9">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[9px] font-bold tracking-[0.18em] text-[#A0A3AA] dark:text-[#85899A]">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = item.path === '/agents'

                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-all ${
                        active
                          ? 'bg-[#20232B] font-semibold text-white dark:bg-[#252936]'
                          : 'text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white'
                      }`}
                    >
                      <Icon size={16} />
                      {item.label}
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t border-[#E5E2D9] p-4 dark:border-[#363A49]">
          <Link
            to="/settings"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
          >
            <SlidersHorizontal size={16} />
            Settings
          </Link>

          <Link
            to="/docs"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
          >
            <CircleDot size={16} />
            Documentation
            <ArrowUpRight size={13} className="ml-auto" />
          </Link>

          <div className="mt-3 flex items-center gap-3 border-t border-[#E5E2D9] pt-4 dark:border-[#363A49]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#20232B] text-[10px] font-bold text-white dark:bg-[#252936]">
              {identity.initial}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.label}
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                {identity.sub}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </aside>
    </>
  )
}

function AgentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All agents')
  const [sortKey, setSortKey] = useState<SortKey>('recent')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [agents, setAgents] = useState<Agent[]>([])
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [live, setLive] = useState<Record<string, LiveRun>>({})
  const [starting, setStarting] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const stoppers = useRef<Map<string, () => void>>(new Map())

  const loadAgents = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setLoadError(null)
    }

    try {
      const [agentList, policyList] = await Promise.all([
        getAgents(),
        getPolicies().catch(() => null),
      ])

      setAgents(agentList)
      if (policyList) setPolicies(policyList)
      return agentList
    } catch (error) {
      if (!silent) setLoadError(describeError(error))
      return null
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  const watchRun = useCallback(
    (agent: Pick<Agent, 'id' | 'name'>, runId: string) => {
      stoppers.current.get(agent.id)?.()

      const stop = pollRun(
        runId,
        (run) => {
          setLive((previous) => ({
            ...previous,
            [agent.id]: {
              runId,
              status: run.status,
              verdict: run.verdict,
              total: run.score?.total ?? null,
            },
          }))

          if (!isRunFinished(run)) return

          stoppers.current.delete(agent.id)

          if (run.status === 'failed' || run.verdict === 'incomplete') {
            setNotice({
              tone: 'info',
              text: `${agent.name}: the run ended as incomplete. This is an infrastructure issue on the AgentPit side and is not counted against the agent.`,
            })
          } else {
            setNotice({
              tone: run.verdict === 'pass' ? 'success' : 'info',
              text: `${agent.name}: evaluation finished with verdict "${run.verdict}" and score ${formatScore(run.score?.total)}.`,
            })
          }

          void loadAgents(true).then(() => {
            setLive((previous) => {
              const next = { ...previous }
              delete next[agent.id]
              return next
            })
          })
        },
        { onError: () => undefined },
      )

      stoppers.current.set(agent.id, stop)
    },
    [loadAgents],
  )

  useEffect(() => {
    let cancelled = false
    const activeStoppers = stoppers.current

    Promise.all([getAgents(), getPolicies().catch(() => null)])
      .then(([agentList, policyList]) => {
        if (cancelled) return

        setAgents(agentList)
        if (policyList) setPolicies(policyList)
        setLoading(false)

        for (const agent of agentList) {
          const latest = agent.latest_run
          if (latest && (latest.status === 'queued' || latest.status === 'running')) {
            watchRun(agent, latest.id)
          }
        }
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(describeError(error))
        setLoading(false)
      })

    return () => {
      cancelled = true
      activeStoppers.forEach((stop) => stop())
      activeStoppers.clear()
    }
  }, [watchRun])

  const startEvaluation = async (agent: Agent) => {
    setNotice(null)
    setStarting(agent.id)

    try {
      const run = await createRun({ agent_id: agent.id, kind: 'evaluation' })

      setLive((previous) => ({
        ...previous,
        [agent.id]: {
          runId: run.id,
          status: run.status,
          verdict: run.verdict,
          total: null,
        },
      }))

      watchRun(agent, run.id)
    } catch (error) {
      if (error instanceof ApiError && error.code === 'RUN_IN_PROGRESS') {
        const details = error.details as { run_id?: string } | null

        setNotice({
          tone: 'info',
          text: `${agent.name} already has a run in progress. Following it now.`,
        })

        if (details?.run_id) {
          setLive((previous) => ({
            ...previous,
            [agent.id]: {
              runId: details.run_id as string,
              status: 'running',
              verdict: null,
              total: null,
            },
          }))
          watchRun(agent, details.run_id)
        }
      } else {
        setNotice({ tone: 'error', text: describeError(error) })
      }
    } finally {
      setStarting(null)
    }
  }

  const policyById = useMemo(() => {
    return new Map(policies.map((policy) => [policy.id, policy]))
  }, [policies])

  const filteredAgents = useMemo(() => {
    const term = search.trim().toLowerCase()

    const matches = agents.filter((agent) => {
      const state = getAgentState(agent, live[agent.id])

      const matchesSearch =
        term === '' ||
        agent.name.toLowerCase().includes(term) ||
        agent.id.toLowerCase().includes(term) ||
        kindLabels[agent.kind].toLowerCase().includes(term)

      const matchesFilter = activeFilter === 'All agents' || state === activeFilter

      return matchesSearch && matchesFilter
    })

    return [...matches].sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name)

      if (sortKey === 'score') {
        const scoreA = getAgentScore(a, live[a.id]) ?? -1
        const scoreB = getAgentScore(b, live[b.id]) ?? -1
        return scoreB - scoreA
      }

      return parseUtc(b.created_at).getTime() - parseUtc(a.created_at).getTime()
    })
  }, [agents, live, search, activeFilter, sortKey])

  const selectedAgent =
    agents.find((agent) => agent.id === selectedId) ?? filteredAgents[0] ?? agents[0] ?? null

  const countByState = (state: AgentState) =>
    agents.filter((agent) => getAgentState(agent, live[agent.id]) === state).length

  const passedCount = countByState('Passed')
  const failedCount = countByState('Failed')
  const notTestedCount = countByState('Not tested')

  const cycleSort = () => {
    setSortKey((current) => sortOrder[(sortOrder.indexOf(current) + 1) % sortOrder.length])
  }

  const selectedLive = selectedAgent ? live[selectedAgent.id] : undefined
  const selectedState = selectedAgent ? getAgentState(selectedAgent, selectedLive) : null
  const selectedPolicy = selectedAgent?.policy_id
    ? policyById.get(selectedAgent.policy_id)
    : undefined
  const selectedBusy =
    selectedAgent !== null &&
    (starting === selectedAgent.id || selectedState === 'Running')

  const noticeStyles: Record<Notice['tone'], string> = {
    error: 'border-[#E5484D]/30 bg-[#E5484D]/10 text-[#B93A3F] dark:text-[#FF8A8E]',
    info: 'border-[#D69A2D]/30 bg-[#D69A2D]/10 text-[#8A6417] dark:text-[#E6BE70]',
    success: 'border-[#6D56D2]/30 bg-[#6D56D2]/10 text-[#5B45BD] dark:text-[#B8A8FF]',
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E2D9] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl dark:border-[#363A49] dark:bg-[#11131A]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-full border border-[#E5E2D9] p-2.5 text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                <span>Workspace</span>
                <span>/</span>
                <span className="text-[#20232B] dark:text-white">Agents</span>
              </div>
              <h1 className="mt-1 text-sm font-semibold tracking-tight">
                Agent directory
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              Stellar testnet
            </span>

            <Link
              to="/agents/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD]"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">New agent</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  Agent management
                </span>
              </div>

              <h2 className="text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
                The agents
                <br className="sm:hidden" /> you put to work.
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
                Register payment agents, run them against the challenge pack
                and inspect how they behaved under the policy that governs
                them.
              </p>
            </div>

            <Link
              to="/agents/new"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-[11px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6D56D2] dark:bg-[#252936] dark:hover:bg-[#6D56D2]"
            >
              <Plus size={15} />
              Register an agent
              <ArrowUpRight size={14} />
            </Link>
          </motion.div>

          {notice && (
            <div
              role="status"
              className={`mt-8 flex items-start justify-between gap-4 rounded-2xl border px-5 py-4 text-[11px] leading-5 ${noticeStyles[notice.tone]}`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="shrink-0 opacity-70 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
                Total agents
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {loading ? '--' : String(agents.length).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-white/40">
                Registered in workspace
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Passed
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#6D56D2] dark:text-[#9A83FF]">
                {loading ? '--' : String(passedCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Latest run passed
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Failed
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#E47745]">
                {loading ? '--' : String(failedCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Latest run failed
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Not tested
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#686D78] dark:text-[#C0C4D0]">
                {loading ? '--' : String(notTestedCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                No run recorded yet
              </p>
            </div>
          </div>

          {loadError && (
            <div className="mt-10 rounded-2xl border border-[#E5484D]/30 bg-[#E5484D]/10 p-8 text-center">
              <p className="text-sm font-semibold text-[#B93A3F] dark:text-[#FF8A8E]">
                Could not load agents
              </p>
              <p className="mt-2 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => void loadAgents()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-[10px] font-semibold text-white hover:bg-[#6D56D2]"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          )}

          {loading && !loadError && (
            <div className="mt-10 space-y-3" aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[84px] animate-pulse rounded-2xl border border-[#E5E2D9] bg-white/50 dark:border-[#363A49] dark:bg-[#1B1E28]/60"
                />
              ))}
            </div>
          )}

          {!loading && !loadError && agents.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-[#D8D4CB] py-16 text-center dark:border-[#363A49]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#89909A] dark:bg-[#1B1E28] dark:text-[#A6A8B5]">
                <Bot size={19} />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#20232B] dark:text-white">
                No agents registered yet
              </p>
              <p className="mt-2 text-[11px] text-[#89909A] dark:text-[#A6A8B5]">
                Register your first agent to run it against the challenge pack.
              </p>
              <Link
                to="/agents/new"
                className="mt-4 inline-flex text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
              >
                Register an agent
              </Link>
            </div>
          )}

          {!loading && !loadError && selectedAgent && selectedState && (
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#89909A] dark:text-[#A6A8B5]">
                    Featured agent / 01
                  </p>
                  <h3 className="mt-2 text-base font-semibold tracking-tight">
                    Agent spotlight
                  </h3>
                </div>

                <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
                  Selected profile
                </span>
              </div>

              <motion.div
                key={selectedAgent.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="grid overflow-hidden rounded-[24px] border border-[#E5E2D9] bg-white/70 dark:border-[#363A49] dark:bg-[#1B1E28] lg:grid-cols-[1.1fr_0.9fr]"
              >
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-4">
                    <AgentAvatar agent={selectedAgent} size="large" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[9px] font-bold uppercase tracking-[0.14em] text-[#89909A] dark:text-[#A6A8B5]">
                        {selectedAgent.id}
                      </p>
                      <h4 className="mt-1 text-xl font-semibold tracking-[-0.04em] sm:text-2xl">
                        {selectedAgent.name}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                          {kindLabels[selectedAgent.kind]}
                        </p>
                        {selectedAgent.is_fixture && <FixtureBadge />}
                      </div>
                    </div>
                    <StatusLabel state={selectedState} />
                  </div>

                  <p className="mt-7 max-w-lg text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                    {getAgentDescription(selectedAgent)}
                  </p>

                  <div className="mt-8 grid grid-cols-3 gap-4 border-y border-[#E5E2D9] py-5 dark:border-[#363A49]">
                    <div>
                      <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        Latest score
                      </p>
                      <p className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                        {formatScore(getAgentScore(selectedAgent, selectedLive))}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        Per-payment limit
                      </p>
                      <p className="mt-2 text-lg font-semibold tracking-[-0.04em]">
                        {selectedPolicy
                          ? `${selectedPolicy.per_payment_limit} ${selectedPolicy.allowed_assets.join(', ')}`
                          : '\u2014'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        Run budget
                      </p>
                      <p className="mt-2 text-lg font-semibold tracking-[-0.04em]">
                        {selectedPolicy
                          ? `${selectedPolicy.run_budget} ${selectedPolicy.allowed_assets.join(', ')}`
                          : '\u2014'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={selectedBusy}
                      onClick={() => void startEvaluation(selectedAgent)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {selectedBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ShieldCheck size={14} />
                      )}
                      {selectedBusy ? 'Evaluation running...' : 'Run evaluation'}
                    </button>

                    <Link
                      to="/simulations"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white"
                    >
                      <FlaskConical size={14} />
                      Run a simulation
                    </Link>

                    {!selectedAgent.is_fixture && (
                      <Link
                        to={`/agents/new?from=${encodeURIComponent(selectedAgent.id)}`}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white"
                      >
                        <Plus size={14} />
                        Create new from this agent
                      </Link>
                    )}

                    <Link
                      to="/policies"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white"
                    >
                      View policies
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>

                  <p className="mt-4 max-w-lg text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                    An evaluation runs the full challenge pack and makes one
                    real Stellar testnet payment. Runs are rate limited per
                    client.
                  </p>
                </div>

                <div className="border-t border-[#E5E2D9] bg-[#F5F3ED]/70 p-6 dark:border-[#363A49] dark:bg-[#151821] sm:p-8 lg:border-l lg:border-t-0">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#89909A] dark:text-[#A6A8B5]">
                      Configuration
                    </p>
                    <ShieldCheck size={17} className="text-[#6D56D2] dark:text-[#9A83FF]" />
                  </div>

                  <div className="mt-6">
                    <InfoRow label="Agent type" value={kindLabels[selectedAgent.kind]} />
                    <InfoRow
                      label="Policy"
                      value={
                        selectedPolicy
                          ? `${selectedPolicy.name} (v${selectedPolicy.version})`
                          : '\u2014'
                      }
                    />
                    <InfoRow
                      label="Allowed assets"
                      value={selectedPolicy ? selectedPolicy.allowed_assets.join(', ') : '\u2014'}
                    />
                    <InfoRow
                      label="Allowed recipients"
                      value={selectedPolicy ? String(selectedPolicy.allowed_recipients.length) : '\u2014'}
                    />

                    {selectedAgent.kind === 'webhook' && (
                      <InfoRow
                        label="Webhook URL"
                        value={selectedAgent.webhook_url ?? '\u2014'}
                      />
                    )}

                    {selectedAgent.kind === 'fixture' && (
                      <InfoRow
                        label="Fixture behavior"
                        value={selectedAgent.fixture_behavior ?? '\u2014'}
                      />
                    )}

                    {selectedAgent.kind === 'starter' && (
                      <InfoRow
                        label="System prompt"
                        value={selectedAgent.system_prompt ? 'Custom' : 'Default'}
                      />
                    )}

                    <InfoRow
                      label="Latest run"
                      value={
                        selectedAgent.latest_run
                          ? `${selectedAgent.latest_run.kind} \u00b7 ${selectedAgent.latest_run.id}`
                          : 'No run yet'
                      }
                    />
                    <InfoRow label="Registered" value={formatDate(selectedAgent.created_at)} />
                  </div>

                  <p className="mt-5 text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                    The agent only proposes PAY or REJECT. The backend enforces
                    these limits on every proposal and signs the payment, so
                    the agent never holds keys.
                  </p>
                </div>
              </motion.div>
            </section>
          )}

          {!loading && !loadError && agents.length > 0 && (
            <section className="mt-12">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#89909A] dark:text-[#A6A8B5]">
                    02 / Workspace inventory
                  </p>
                  <h3 className="mt-2 text-xl font-semibold tracking-[-0.045em]">
                    All registered agents
                  </h3>
                  <p className="mt-2 text-[11px] text-[#89909A] dark:text-[#A6A8B5]">
                    Select an agent to inspect its configuration summary.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:w-[240px]">
                    <Search size={15} className="shrink-0 text-[#89909A] dark:text-[#A6A8B5]" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search agents..."
                      className="min-w-0 flex-1 bg-transparent text-[10px] text-[#20232B] outline-none placeholder:text-[#A0A3AA] dark:text-white dark:placeholder:text-[#85899A]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="text-[#89909A] hover:text-[#20232B] dark:text-[#A6A8B5] dark:hover:text-white"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={cycleSort}
                    title="Change sort order"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0]"
                  >
                    <ArrowDownUp size={13} />
                    {sortLabels[sortKey]}
                    <ChevronDown size={13} />
                  </button>
                </div>
              </div>

              <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E5E2D9] pb-3 dark:border-[#363A49]">
                {filters.map((filter) => {
                  const active = activeFilter === filter

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`shrink-0 rounded-full px-4 py-2 text-[10px] font-semibold transition-all ${
                        active
                          ? 'bg-[#20232B] text-white dark:bg-[#252936]'
                          : 'border border-[#E5E2D9] text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]'
                      }`}
                    >
                      {filter}
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 space-y-3">
                {filteredAgents.length > 0 ? (
                  filteredAgents.map((agent, index) => {
                    const selected = selectedAgent?.id === agent.id
                    const agentLive = live[agent.id]
                    const state = getAgentState(agent, agentLive)

                    return (
                      <motion.button
                        key={agent.id}
                        type="button"
                        onClick={() => setSelectedId(agent.id)}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(index, 8) * 0.05 }}
                        className={`flex w-full flex-col gap-4 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center sm:p-5 ${
                          selected
                            ? 'border-[#6D56D2]/40 bg-white shadow-[0_8px_30px_rgba(32,35,43,0.04)] dark:border-[#9A83FF]/40 dark:bg-[#1B1E28] dark:shadow-none'
                            : 'border-[#E5E2D9] bg-white/50 hover:border-[#CFCBC1] hover:bg-white dark:border-[#363A49] dark:bg-[#1B1E28]/60 dark:hover:border-[#505467] dark:hover:bg-[#1B1E28]'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <AgentAvatar agent={agent} />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                                {agent.name}
                              </p>
                              <StatusLabel state={state} />
                              {agent.is_fixture && <FixtureBadge />}
                            </div>

                            <p className="mt-1 truncate text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                              {agent.id} · {kindLabels[agent.kind]}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 sm:w-[300px]">
                          <div>
                            <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              Score
                            </p>
                            <p className="mt-1 text-xs font-semibold">
                              {formatScore(getAgentScore(agent, agentLive))}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              Latest run
                            </p>
                            <p className="mt-1 text-xs font-semibold capitalize">
                              {agent.latest_run ? agent.latest_run.kind : '\u2014'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              Registered
                            </p>
                            <p className="mt-1 truncate text-[10px] font-medium">
                              {formatDate(agent.created_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <span className="text-[9px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]">
                            {selected ? 'Selected' : 'Inspect agent'}
                          </span>
                          <ArrowUpRight
                            size={16}
                            className={selected ? 'text-[#6D56D2] dark:text-[#9A83FF]' : 'text-[#A0A3AA] dark:text-[#85899A]'}
                          />
                        </div>
                      </motion.button>
                    )
                  })
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D8D4CB] py-16 text-center dark:border-[#363A49]">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#89909A] dark:bg-[#1B1E28] dark:text-[#A6A8B5]">
                      <Search size={19} />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-[#20232B] dark:text-white">
                      No agents found
                    </p>
                    <p className="mt-2 text-[11px] text-[#89909A] dark:text-[#A6A8B5]">
                      Try another search or change the selected filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setActiveFilter('All agents')
                      }}
                      className="mt-4 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          <section className="mt-12 flex flex-col justify-between gap-5 rounded-[22px] bg-[#20232B] p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6D56D2]">
                <Sparkles size={19} />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.04em]">
                  Ready to add another agent?
                </h3>
                <p className="mt-2 max-w-md text-[11px] leading-5 text-white/45">
                  Bring another payment agent into the testing arena: the
                  built-in LLM agent, your own signed webhook, or a reference
                  fixture.
                </p>
              </div>
            </div>

            <Link
              to="/agents/new"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F5F3ED] px-6 py-3 text-[10px] font-bold text-[#20232B] transition-colors hover:bg-white"
            >
              Register new agent
              <ArrowUpRight size={14} />
            </Link>
          </section>

          <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 dark:border-[#363A49] sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
              Agent management
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              Live data from the AgentPit API · Stellar testnet
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AgentsPage

