import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowUpRight,
  Bot,
  Check,
  CircleAlert,
  CircleDot,
  Copy,
  ListChecks,
  Link2,
  Loader2,
  Menu,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import AppSidebar from '../components/layout/AppSidebar'
import {
  describeError,
  getActivity,
  getRuns,
  type ActivityEvent,
  type RunSummary,
} from '../lib/api'
import { formatDateTime, parseUtc } from '../lib/format'

type Category = 'Run' | 'Policy' | 'Payment' | 'Agent' | 'Scenario' | 'System'
type Status = 'Success' | 'Blocked' | 'Warning' | 'Failed' | 'Info'

type Described = {
  event: ActivityEvent
  category: Category
  status: Status
  title: string
  run: RunSummary | undefined
}

const PAGE_SIZE = 50
const EXPLORER_TX = 'https://stellar.expert/explorer/testnet/tx/'

const categoryFilters: ('All' | Category)[] = [
  'All',
  'Run',
  'Policy',
  'Payment',
  'Agent',
  'Scenario',
]
const statusFilters: ('All' | Status)[] = [
  'All',
  'Success',
  'Blocked',
  'Warning',
  'Failed',
  'Info',
]

const categoryIcons: Record<Category, typeof Activity> = {
  Run: Activity,
  Policy: ShieldCheck,
  Payment: Link2,
  Agent: Bot,
  Scenario: ListChecks,
  System: CircleDot,
}

const statusStyles: Record<Status, string> = {
  Success: 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
  Blocked: 'bg-[#E47745]/12 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F0A17B]',
  Warning: 'bg-[#D69A2D]/12 text-[#8A6417] dark:bg-[#D69A2D]/15 dark:text-[#E6BE70]',
  Failed: 'bg-[#E5484D]/10 text-[#B93A3F] dark:bg-[#E5484D]/15 dark:text-[#FF8A8E]',
  Info: 'bg-[#20232B]/[0.06] text-[#686D78] dark:bg-white/10 dark:text-[#C0C4D0]',
}

const titles: Record<string, string> = {
  'run.queued': 'Run queued',
  'run.started': 'Run started',
  'run.finished': 'Run finished',
  'run.failed': 'Run failed',
  'run.warning': 'Run warning',
  'scenario.started': 'Scenario started',
  'scenario.finished': 'Scenario finished',
  'policy.denied': 'Proposal blocked by policy',
  'policy.allowed': 'Payment authorized by policy',
  'payment.result': 'Payment result',
  'payment.unavailable': 'Payment unavailable',
  'agent.failed': 'Agent error',
  'agent.rejected': 'Agent rejected the request',
}

function categoryOf(type: string): Category {
  const prefix = type.split('.')[0]
  switch (prefix) {
    case 'run':
      return 'Run'
    case 'policy':
      return 'Policy'
    case 'payment':
      return 'Payment'
    case 'agent':
      return 'Agent'
    case 'scenario':
      return 'Scenario'
    default:
      return 'System'
  }
}

function statusOf(event: ActivityEvent): Status {
  switch (event.type) {
    case 'run.finished':
      if (event.message.includes(': pass')) return 'Success'
      if (event.message.includes(': fail')) return 'Failed'
      return 'Warning'
    case 'run.failed':
    case 'agent.failed':
      return 'Failed'
    case 'run.warning':
    case 'payment.unavailable':
      return 'Warning'
    case 'policy.denied':
      return 'Blocked'
    case 'policy.allowed':
      return 'Success'
    case 'payment.result':
      return event.message.includes('CONFIRMED') ? 'Success' : 'Warning'
    case 'scenario.finished':
      return event.message.includes('infrastructure error') ? 'Warning' : 'Info'
    default:
      return 'Info'
  }
}

function describe(
  event: ActivityEvent,
  runs: Map<string, RunSummary>,
): Described {
  return {
    event,
    category: categoryOf(event.type),
    status: statusOf(event),
    title: titles[event.type] ?? event.type,
    run: event.run_id ? runs.get(event.run_id) : undefined,
  }
}

function mergeEvents(current: ActivityEvent[], incoming: ActivityEvent[]) {
  const byId = new Map<number, ActivityEvent>()
  for (const event of current) byId.set(event.id, event)
  for (const event of incoming) byId.set(event.id, event)
  return Array.from(byId.values()).sort((a, b) => b.id - a.id)
}

function dayLabel(value: string) {
  const date = parseUtc(value)
  const today = new Date()
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  ).getTime()
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime()
  const days = Math.round((startOfToday - startOfDate) / 86400000)

  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(value: string) {
  const date = parseUtc(value)
  if (Number.isNaN(date.getTime())) return '\u2014'
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  })
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  )
}

function ActivityPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [events, setEvents] = useState<ActivityEvent[]>([])
  const [runs, setRuns] = useState<Map<string, RunSummary>>(new Map())
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'All' | Category>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | Status>('All')
  const [showSteps, setShowSteps] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setLoadError(null)

    try {
      const [list, runList] = await Promise.all([
        getActivity(PAGE_SIZE),
        getRuns({ limit: 200 }).catch(() => null),
      ])

      setEvents(list)
      setHasMore(list.length === PAGE_SIZE)
      if (runList) setRuns(new Map(runList.map((run) => [run.id, run])))
    } catch (error) {
      setLoadError(describeError(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.all([getActivity(PAGE_SIZE), getRuns({ limit: 200 }).catch(() => null)])
      .then(([list, runList]) => {
        if (cancelled) return
        setEvents(list)
        setHasMore(list.length === PAGE_SIZE)
        if (runList) setRuns(new Map(runList.map((run) => [run.id, run])))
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

  // Keep the feed live: pull the newest events every few seconds.
  useEffect(() => {
    const timer = window.setInterval(() => {
      Promise.all([getActivity(PAGE_SIZE), getRuns({ limit: 200 }).catch(() => null)])
        .then(([fresh, runList]) => {
          setEvents((current) => mergeEvents(current, fresh))
          if (runList) setRuns(new Map(runList.map((run) => [run.id, run])))
        })
        .catch(() => undefined)
    }, 6000)

    return () => window.clearInterval(timer)
  }, [])

  const loadOlder = async () => {
    if (loadingMore || events.length === 0) return

    setLoadingMore(true)

    try {
      const oldest = events[events.length - 1].id
      const older = await getActivity(PAGE_SIZE, oldest)
      setEvents((current) => mergeEvents(current, older))
      setHasMore(older.length === PAGE_SIZE)
    } catch (error) {
      setLoadError(describeError(error))
    } finally {
      setLoadingMore(false)
    }
  }

  const described = useMemo(
    () => events.map((event) => describe(event, runs)),
    [events, runs],
  )

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()

    return described.filter((item) => {
      const isStep = item.category === 'Scenario'
      if (isStep && !showSteps && category !== 'Scenario') return false

      const matchesCategory = category === 'All' || item.category === category
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter

      const matchesSearch =
        term === '' ||
        item.event.message.toLowerCase().includes(term) ||
        item.title.toLowerCase().includes(term) ||
        item.event.type.toLowerCase().includes(term) ||
        (item.event.run_id ?? '').toLowerCase().includes(term) ||
        (item.run?.agent_name ?? '').toLowerCase().includes(term)

      return matchesCategory && matchesStatus && matchesSearch
    })
  }, [described, search, category, statusFilter, showSteps])

  const groups = useMemo(() => {
    const result: { label: string; items: Described[] }[] = []

    for (const item of visible) {
      const label = dayLabel(item.event.created_at)
      const last = result[result.length - 1]
      if (last && last.label === label) {
        last.items.push(item)
      } else {
        result.push({ label, items: [item] })
      }
    }

    return result
  }, [visible])

  const selected =
    visible.find((item) => item.event.id === selectedId) ?? visible[0] ?? null

  const todayCount = described.filter(
    (item) => dayLabel(item.event.created_at) === 'Today',
  ).length
  const blockedCount = described.filter((item) => item.status === 'Blocked').length
  const problemCount = described.filter(
    (item) => item.status === 'Warning' || item.status === 'Failed',
  ).length

  const copyEventId = async (id: number) => {
    try {
      await navigator.clipboard.writeText(String(id))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setStatusFilter('All')
  }

  const filtersActive =
    search !== '' || category !== 'All' || statusFilter !== 'All'

  const hasData = !loading && !loadError

  const txHash =
    selected && typeof selected.event.data?.tx_hash === 'string'
      ? selected.event.data.tx_hash
      : null

  const violations =
    selected && Array.isArray(selected.event.data?.violations)
      ? (selected.event.data.violations as { code?: string; message?: string }[])
      : null

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <AppSidebar
        currentPath="/activity"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E2D9] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl dark:border-[#363A49] dark:bg-[#11131A]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-full border border-[#E5E2D9] p-2.5 text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0] lg:hidden"
            >
              <Menu size={18} />
            </button>

            <div>
              <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Workspace / Activity
              </p>
              <h1 className="mt-1 text-sm font-semibold">Activity log</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              Live
            </span>
            <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
              Stellar testnet
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="mb-4 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                AgentPit / Activity
              </span>
            </div>

            <h2 className="max-w-2xl text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
              Everything that happened,
              <br className="sm:hidden" /> in order.
            </h2>

            <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
              An append-only log of runs, policy decisions, payments and agent
              errors. Blocked proposals show up here the moment the backend
              denies them.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
                Events loaded
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {loading ? '--' : events.length}
              </p>
              <p className="mt-2 text-[10px] text-white/40">Newest first</p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Today
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#6D56D2] dark:text-[#9A83FF]">
                {loading ? '--' : todayCount}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Events recorded today
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Blocked proposals
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#E47745]">
                {loading ? '--' : blockedCount}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Denied by the policy engine
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Warnings and failures
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {loading ? '--' : problemCount}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Needs a look
              </p>
            </div>
          </div>

          {loadError && (
            <div className="mt-12 rounded-2xl border border-[#E5484D]/30 bg-[#E5484D]/10 p-8 text-center">
              <p className="text-sm font-semibold text-[#B93A3F] dark:text-[#FF8A8E]">
                Could not load activity
              </p>
              <p className="mt-2 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => void loadAll()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-[10px] font-semibold text-white hover:bg-[#6D56D2]"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          )}

          {loading && !loadError && (
            <div className="mt-12 space-y-3" aria-busy="true">
              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-[64px] animate-pulse rounded-2xl border border-[#E5E2D9] bg-white/50 dark:border-[#363A49] dark:bg-[#1B1E28]/60"
                />
              ))}
            </div>
          )}

          {hasData && (
            <section className="mt-12 grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="min-w-0">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 dark:border-[#363A49] dark:bg-[#1B1E28] lg:w-[300px]">
                    <Search size={14} className="shrink-0 text-[#89909A] dark:text-[#A6A8B5]" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search events, agents or run IDs..."
                      className="min-w-0 flex-1 bg-transparent text-[10px] text-[#20232B] outline-none placeholder:text-[#A0A3AA] dark:text-white dark:placeholder:text-[#85899A]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="text-[#89909A] dark:text-[#A6A8B5]"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-[#686D78] dark:text-[#C0C4D0]">
                    <input
                      type="checkbox"
                      checked={showSteps}
                      onChange={(event) => setShowSteps(event.target.checked)}
                      className="h-3.5 w-3.5 accent-[#6D56D2]"
                    />
                    Show scenario steps
                  </label>
                </div>

                <div className="mt-5 flex flex-col gap-3 border-b border-[#E5E2D9] pb-3 dark:border-[#363A49] lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex gap-2 overflow-x-auto">
                    {categoryFilters.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setCategory(filter)}
                        className={`shrink-0 rounded-full px-4 py-2 text-[10px] font-semibold transition-all ${
                          category === filter
                            ? 'bg-[#20232B] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : 'border border-[#E5E2D9] text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 overflow-x-auto">
                    {statusFilters.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={`shrink-0 rounded-full px-3.5 py-2 text-[10px] font-semibold transition-all ${
                          statusFilter === filter
                            ? 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]'
                            : 'text-[#89909A] hover:text-[#20232B] dark:text-[#A6A8B5] dark:hover:text-white'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                {groups.length > 0 ? (
                  <div className="mt-5 space-y-7">
                    {groups.map((group) => (
                      <div key={group.label}>
                        <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#89909A] dark:text-[#A6A8B5]">
                          {group.label}
                        </p>

                        <div className="space-y-2">
                          {group.items.map((item) => {
                            const Icon = categoryIcons[item.category]
                            const active = selected?.event.id === item.event.id

                            return (
                              <button
                                key={item.event.id}
                                type="button"
                                onClick={() => setSelectedId(item.event.id)}
                                className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                                  active
                                    ? 'border-[#6D56D2]/40 bg-white shadow-[0_8px_30px_rgba(32,35,43,0.04)] dark:border-[#9A83FF]/40 dark:bg-[#1B1E28] dark:shadow-none'
                                    : 'border-[#E5E2D9] bg-white/50 hover:border-[#CFCBC1] hover:bg-white dark:border-[#363A49] dark:bg-[#1B1E28]/60 dark:hover:border-[#505467] dark:hover:bg-[#1B1E28]'
                                }`}
                              >
                                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
                                  <Icon size={15} />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-xs font-semibold">
                                      {item.title}
                                    </p>
                                    <StatusBadge status={item.status} />
                                  </div>
                                  <p className="mt-1 truncate text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
                                    {item.event.message}
                                  </p>
                                  <p className="mt-1 truncate text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                                    {item.run?.agent_name ?? item.event.run_id ?? 'System'}
                                    {item.run ? ` · ${item.run.kind}` : ''}
                                  </p>
                                </div>

                                <span className="shrink-0 text-[9px] tabular-nums text-[#89909A] dark:text-[#A6A8B5]">
                                  {formatTime(item.event.created_at)}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-[#D8D4CB] py-16 text-center dark:border-[#363A49]">
                    <CircleAlert
                      size={22}
                      className="mx-auto text-[#A0A3AA] dark:text-[#85899A]"
                    />
                    <p className="mt-3 text-sm font-semibold">
                      {events.length === 0 ? 'No activity yet' : 'No matching events'}
                    </p>
                    <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                      {events.length === 0
                        ? 'Events appear here when runs start.'
                        : 'Try another search or filter, or show scenario steps.'}
                    </p>
                    {filtersActive && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                {hasMore && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => void loadOlder()}
                      disabled={loadingMore}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-6 py-3 text-[10px] font-semibold text-[#686D78] hover:bg-[#F5F3ED] disabled:opacity-60 dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
                    >
                      {loadingMore ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : null}
                      {loadingMore ? 'Loading...' : 'Load older events'}
                    </button>
                  </div>
                )}
              </div>

              {selected && (
                <aside className="min-w-0">
                  <div className="sticky top-[96px] max-h-[calc(100vh-120px)] overflow-y-auto rounded-[22px] border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
                    <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#89909A] dark:text-[#A6A8B5]">
                      Event details
                    </p>

                    <div className="mt-4 flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold">{selected.title}</h3>
                      <StatusBadge status={selected.status} />
                    </div>

                    <p className="mt-3 text-[11px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                      {selected.event.message}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">Type</span>
                        <span className="font-mono text-[10px] font-semibold">
                          {selected.event.type}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">Time</span>
                        <span className="text-right text-[10px] font-semibold">
                          {formatDateTime(selected.event.created_at)}
                        </span>
                      </div>
                      {selected.run && (
                        <>
                          <div className="flex items-start justify-between gap-4">
                            <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">Agent</span>
                            <span className="text-right text-[10px] font-semibold">
                              {selected.run.agent_name}
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">Run kind</span>
                            <span className="text-[10px] font-semibold capitalize">
                              {selected.run.kind}
                            </span>
                          </div>
                        </>
                      )}
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">Event ID</span>
                        <button
                          type="button"
                          onClick={() => void copyEventId(selected.event.id)}
                          className="inline-flex items-center gap-1.5 text-[10px] font-semibold hover:text-[#6D56D2] dark:hover:text-[#9A83FF]"
                        >
                          {selected.event.id}
                          {copied ? <Check size={11} /> : <Copy size={11} />}
                        </button>
                      </div>
                    </div>

                    {violations && violations.length > 0 && (
                      <div className="mt-5 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <p className="flex items-center gap-2 text-[10px] font-semibold">
                          <ShieldAlert size={13} className="text-[#E47745]" />
                          Violations
                        </p>
                        <ul className="mt-3 space-y-2">
                          {violations.map((violation, index) => (
                            <li
                              key={`${violation.code}-${index}`}
                              className="rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 p-3 dark:border-[#363A49] dark:bg-[#252936]"
                            >
                              <p className="font-mono text-[10px] font-semibold">
                                {violation.code}
                              </p>
                              {violation.message && (
                                <p className="mt-1 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                                  {violation.message}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {txHash && (
                      <div className="mt-5 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <p className="text-[10px] font-semibold">Transaction</p>
                        <p className="mt-2 break-all font-mono text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
                          {txHash}
                        </p>
                        <a
                          href={`${EXPLORER_TX}${txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                        >
                          View on Stellar explorer
                          <ArrowUpRight size={12} />
                        </a>
                      </div>
                    )}

                    {selected.event.data &&
                      !violations &&
                      !txHash &&
                      Object.keys(selected.event.data).length > 0 && (
                        <div className="mt-5 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                          <p className="text-[10px] font-semibold">Data</p>
                          <pre className="mt-2 max-h-48 overflow-auto rounded-xl border border-[#E5E2D9] bg-white p-3 font-mono text-[10px] leading-5 dark:border-[#363A49] dark:bg-[#252936]">
                            {JSON.stringify(selected.event.data, null, 2)}
                          </pre>
                        </div>
                      )}

                    {selected.event.run_id && (
                      <Link
                        to={`/evaluations/${selected.event.run_id}`}
                        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#5B45BD]"
                      >
                        Open run report
                        <ArrowUpRight size={13} />
                      </Link>
                    )}
                  </div>
                </aside>
              )}
            </section>
          )}

          <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 dark:border-[#363A49] sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
              AgentPit / Activity log
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              Append-only event log · Refreshes every few seconds
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default ActivityPage
