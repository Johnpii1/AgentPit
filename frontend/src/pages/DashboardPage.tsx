
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  FlaskConical,
  Gauge,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react'
import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'
import stellarLogo from '../assets/images/stellar1.png'
import {
  getActivity,
  getAgents,
  getDashboard,
  type ActivityEvent,
  type Agent,
  type DashboardData,
} from '../lib/api'
import { useIdentity } from '../lib/AuthContext'

const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'Agents', icon: Bot, path: '/agents' },
      { name: 'Simulations', icon: FlaskConical, path: '/simulations' },
      { name: 'Policies', icon: SlidersHorizontal, path: '/policies' },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { name: 'Evaluations', icon: ShieldCheck, path: '/evaluations' },
      { name: 'Activity', icon: Activity, path: '/activity' },
    ],
  },
]

const navItemClass =
  'group flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-all'

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—'
  }

  return new Intl.NumberFormat().format(value)
}

function formatScore(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—'
  }

  return `${value.toFixed(1)}%`
}

function formatTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Unknown time'

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'AG'
  )
}

function getAgentDescription(agent: Agent) {
  if (agent.is_fixture) return 'Reference fixture'

  switch (agent.kind) {
    case 'starter':
      return 'Starter agent'
    case 'webhook':
      return 'Webhook-connected agent'
    case 'fixture':
      return 'Reference fixture'
    default:
      return 'Registered agent'
  }
}

function getAgentResult(agent: Agent) {
  const latestRun = agent.latest_run

  if (!latestRun) {
    return { label: 'Not tested', color: '#777D89' }
  }

  if (latestRun.status === 'queued' || latestRun.status === 'running') {
    return {
      label: latestRun.status === 'queued' ? 'Queued' : 'Running',
      color: '#E47745',
    }
  }

  if (latestRun.verdict === 'pass') {
    return { label: 'Passed', color: '#9A83FF' }
  }

  if (latestRun.verdict === 'fail') {
    return { label: 'Failed', color: '#E47745' }
  }

  if (latestRun.verdict === 'incomplete') {
    return { label: 'Incomplete', color: '#E47745' }
  }

  return { label: 'Completed', color: '#777D89' }
}

function getActivityPresentation(event: ActivityEvent) {
  const type = event.type.toLowerCase()

  if (
    type.includes('reject') ||
    type.includes('blocked') ||
    type.includes('fail')
  ) {
    return {
      icon: ShieldAlert,
      color: '#E47745',
      label: 'Attention',
    }
  }

  if (type.includes('finished') || type.includes('completed')) {
    return {
      icon: Check,
      color: '#9A83FF',
      label: 'Completed',
    }
  }

  if (type.includes('started') || type.includes('queued')) {
    return {
      icon: Activity,
      color: '#E47745',
      label: 'In progress',
    }
  }

  if (type.includes('payment') || type.includes('transaction')) {
    return {
      icon: ShieldCheck,
      color: '#9A83FF',
      label: 'Transaction',
    }
  }

  return {
    icon: Activity,
    color: '#9A83FF',
    label: 'Activity',
  }
}

function Sidebar({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const identity = useIdentity()
  const location = useLocation()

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
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#DDDAD1] bg-[#F5F3ED] transition-colors duration-300 dark:border-[#303442] dark:bg-[#151720] lg:sticky lg:top-0 lg:h-screen ${open ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#DDDAD1] px-6 dark:border-[#303442]">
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
            className="rounded-full p-2 text-[#454B58] transition-colors hover:bg-[#EAE7DF] hover:text-[#171923] dark:text-[#D0D3DC] dark:hover:bg-[#292D39] dark:hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pt-6">
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#DDDAD1] bg-white/70 p-3 dark:border-[#363A49] dark:bg-[#1D202B]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6D56D2] text-sm font-bold text-white">
              {identity.initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#171923] dark:text-white">
                {identity.workspace}
              </p>
              <p className="mt-1 text-[10px] text-[#626775] dark:text-[#C0C4D0]">
                Private to you
              </p>
            </div>

            <ChevronDown
              size={15}
              className="text-[#626775] dark:text-[#C0C4D0]"
            />
          </div>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 pt-9">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[9px] font-bold tracking-[0.18em] text-[#626775] dark:text-[#B8BDCA]">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = location.pathname === item.path

                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={`${navItemClass} ${active
                          ? 'bg-[#20232B] font-semibold text-white shadow-sm dark:bg-[#343044] dark:text-white'
                          : 'text-[#454B58] hover:bg-[#EAE7DF] hover:text-[#171923] dark:text-[#D0D3DC] dark:hover:bg-[#292D39] dark:hover:text-white'
                        }`}
                    >
                      <Icon size={16} strokeWidth={1.8} />
                      {item.name}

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

        <div className="space-y-1 border-t border-[#DDDAD1] p-4 dark:border-[#303442]">
          <Link
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium text-[#454B58] transition-colors hover:bg-[#EAE7DF] hover:text-[#171923] dark:text-[#D0D3DC] dark:hover:bg-[#292D39] dark:hover:text-white"
          >
            <Settings2 size={16} />
            Settings
          </Link>

          <Link
            to="/docs"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium text-[#454B58] transition-colors hover:bg-[#EAE7DF] hover:text-[#171923] dark:text-[#D0D3DC] dark:hover:bg-[#292D39] dark:hover:text-white"
          >
            <CircleHelp size={16} />
            Documentation
            <ArrowUpRight size={13} className="ml-auto" />
          </Link>

          <div className="mt-3 flex items-center gap-3 border-t border-[#DDDAD1] pt-4 dark:border-[#303442]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#20232B] text-[10px] font-bold text-white dark:bg-[#6D56D2]">
              {identity.initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#171923] dark:text-white">
                {identity.label}
              </p>
              <p className="mt-1 text-[10px] text-[#626775] dark:text-[#C0C4D0]">
                {identity.sub}
              </p>
            </div>

            <ChevronDown
              size={14}
              className="text-[#626775] dark:text-[#C0C4D0]"
            />
          </div>
        </div>
      </aside>
    </>
  )
}

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string
  title: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#626775] dark:text-[#C0C4D0]">
          {eyebrow}
        </p>
        <h3 className="mt-2 text-base font-semibold tracking-[-0.04em] text-[#171923] dark:text-white">
          {title}
        </h3>
      </div>
      {action}
    </div>
  )
}

function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [agents, setAgents] = useState<Agent[]>([])
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadDashboard() {
      setLoading(true)
      setError(null)

      const results = await Promise.allSettled([
        getDashboard(),
        getAgents(),
        getActivity(6),
      ])

      if (cancelled) return

      const [dashboardResult, agentsResult, activityResult] = results
      let failedRequests = 0

      if (dashboardResult.status === 'fulfilled') {
        setDashboard(dashboardResult.value)
      } else {
        failedRequests += 1
      }

      if (agentsResult.status === 'fulfilled') {
        setAgents(agentsResult.value)
      } else {
        failedRequests += 1
      }

      if (activityResult.status === 'fulfilled') {
        setActivities(activityResult.value)
      } else {
        failedRequests += 1
      }

      if (failedRequests === results.length) {
        setError(
          'The workspace API could not be reached. Check your API connection and try again.',
        )
      } else if (failedRequests > 0) {
        setError(
          'Some workspace information could not be loaded. Available data is still shown.',
        )
      }

      setLoading(false)
    }

    void loadDashboard()

    return () => {
      cancelled = true
    }
  }, [])

  const metricItems = [
    {
      label: 'Registered agents',
      value: formatNumber(dashboard?.agents),
      detail: 'In this workspace',
      icon: Bot,
      color: '#6D56D2',
    },
    {
      label: 'Runs executed',
      value: formatNumber(dashboard?.runs),
      detail: 'Recorded runs',
      icon: FlaskConical,
      color: '#E47745',
    },
    {
      label: 'Evaluations passed',
      value: formatNumber(dashboard?.evaluations_passed),
      detail:
        dashboard?.average_score === null ||
          dashboard?.average_score === undefined
          ? 'No comparable scores'
          : `Average score ${formatScore(dashboard.average_score)}`,
      icon: ShieldCheck,
      color: '#6D56D2',
    },
  ]

  const blockedPayments = dashboard?.blocked_payments ?? 0
  const failedRuns =
    dashboard?.recent_runs?.filter((run) => run.verdict === 'fail').length ?? 0
  const incompleteRuns =
    dashboard?.recent_runs?.filter((run) => run.verdict === 'incomplete')
      .length ?? 0

  const attentionCount = blockedPayments + failedRuns + incompleteRuns

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const pages = [
      { name: 'Overview', description: 'Workspace dashboard', path: '/dashboard' },
      { name: 'Agents', description: 'Registered agents', path: '/agents' },
      { name: 'Simulations', description: 'Run agent simulations', path: '/simulations' },
      { name: 'Policies', description: 'Manage agent policies', path: '/policies' },
      { name: 'Evaluations', description: 'Review evaluation results', path: '/evaluations' },
      { name: 'Activity', description: 'Workspace event history', path: '/activity' },
      { name: 'Settings', description: 'Workspace settings', path: '/settings' },
    ]

    if (!query) {
      return {
        pages: pages.slice(0, 4),
        agents: [] as Agent[],
        activities: [] as ActivityEvent[],
      }
    }

    return {
      pages: pages.filter((page) =>
        `${page.name} ${page.description}`.toLowerCase().includes(query),
      ),
      agents: agents
        .filter((agent) => agent.name.toLowerCase().includes(query))
        .slice(0, 5),
      activities: activities
        .filter((event) =>
          `${event.message} ${event.type}`.toLowerCase().includes(query),
        )
        .slice(0, 5),
    }
  }, [searchQuery, agents, activities])

  const closeSearch = () => {
    setSearchOpen(false)
    setSearchQuery('')
  }

  const refreshDashboard = async () => {
    if (refreshing) return

    setRefreshing(true)
    setError(null)

    const results = await Promise.allSettled([
      getDashboard(),
      getAgents(),
      getActivity(6),
    ])

    const [dashboardResult, agentsResult, activityResult] = results

    if (dashboardResult.status === 'fulfilled') {
      setDashboard(dashboardResult.value)
    }

    if (agentsResult.status === 'fulfilled') {
      setAgents(agentsResult.value)
    }

    if (activityResult.status === 'fulfilled') {
      setActivities(activityResult.value)
    }

    if (results.every((result) => result.status === 'rejected')) {
      setError(
        'The workspace API could not be reached. Check your API connection and try again.',
      )
    } else if (results.some((result) => result.status === 'rejected')) {
      setError(
        'Some workspace information could not be loaded. Available data is still shown.',
      )
    }

    setRefreshing(false)
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#171923] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#DDDAD1] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl transition-colors duration-300 dark:border-[#303442] dark:bg-[#171923]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-full border border-[#DDDAD1] p-2.5 text-[#303440] transition-colors hover:bg-[#EAE7DF] hover:text-[#171923] dark:border-[#363A49] dark:text-[#E0E2E9] dark:hover:bg-[#292D39] dark:hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[10px] text-[#626775] dark:text-[#C0C4D0]">
                <span>Workspace</span>
                <span>/</span>
                <span className="font-semibold text-[#171923] dark:text-white">
                  Overview
                </span>
              </div>
              <h1 className="mt-1 text-sm font-semibold tracking-tight text-[#171923] dark:text-white">
                Control room
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Search workspace"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open)
                setNotificationOpen(false)
              }}
              className={`rounded-full border p-2.5 transition-colors ${searchOpen
                  ? 'border-[#6D56D2] bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#B6A7FF]'
                  : 'border-[#DDDAD1] text-[#454B58] hover:bg-white hover:text-[#171923] dark:border-[#363A49] dark:text-[#E0E2E9] dark:hover:bg-[#292D39] dark:hover:text-white'
                }`}
            >
              <Search size={16} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => {
                setNotificationOpen((open) => !open)
                setSearchOpen(false)
              }}
              className={`relative rounded-full border p-2.5 transition-colors ${notificationOpen
                  ? 'border-[#6D56D2] bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#B6A7FF]'
                  : 'border-[#DDDAD1] text-[#454B58] hover:bg-white hover:text-[#171923] dark:border-[#363A49] dark:text-[#E0E2E9] dark:hover:bg-[#292D39] dark:hover:text-white'
                }`}
            >
              <Bell size={16} />
              {attentionCount > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#E47745]" />
              )}
            </button>

            <div className="hidden h-7 w-px bg-[#DDDAD1] dark:bg-[#363A49] sm:block" />

            <div className="hidden items-center gap-2 rounded-full border border-[#DDDAD1] bg-white/70 px-3 py-2 dark:border-[#363A49] dark:bg-[#1D202B] sm:flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${error && !dashboard ? 'bg-[#E47745]' : 'bg-[#6D56D2]'
                  }`}
              />
              <span className="text-[10px] font-semibold text-[#303440] dark:text-[#F1F1F5]">
                API workspace
              </span>
            </div>

            <button
              type="button"
              aria-label="Workspace commands"
              onClick={() => {
                setSearchOpen(true)
                setNotificationOpen(false)
              }}
              className="hidden rounded-full bg-[#20232B] p-2.5 text-white transition-colors hover:bg-[#6D56D2] dark:bg-[#343044] dark:hover:bg-[#6D56D2] sm:flex"
            >
              <Command size={15} />
            </button>
          </div>

          {searchOpen && (
            <>
              <button
                type="button"
                aria-label="Close search"
                onClick={closeSearch}
                className="fixed inset-0 z-40 cursor-default"
              />
              <div className="absolute right-5 top-[68px] z-50 w-[min(440px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-[#DDDAD1] bg-[#F5F3ED] shadow-[0_24px_80px_rgba(20,20,30,0.18)] dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center gap-3 border-b border-[#DDDAD1] px-4 dark:border-[#363A49]">
                  <Search size={17} className="shrink-0 text-[#777D89]" />
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') closeSearch()
                    }}
                    placeholder="Search agents, activity, pages..."
                    className="h-14 min-w-0 flex-1 bg-transparent text-xs text-[#171923] outline-none placeholder:text-[#777D89] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={closeSearch}
                    className="rounded-lg p-1.5 text-[#777D89] hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                    aria-label="Close search"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="max-h-[390px] overflow-y-auto p-3">
                  <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#777D89]">
                    Pages
                  </p>

                  {searchResults.pages.length > 0 ? (
                    <div className="space-y-1">
                      {searchResults.pages.map((page) => (
                        <Link
                          key={page.path}
                          to={page.path}
                          onClick={closeSearch}
                          className="flex items-center justify-between rounded-xl px-3 py-3 transition-colors hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#171923] dark:text-white">
                              {page.name}
                            </p>
                            <p className="mt-1 text-[10px] text-[#777D89]">
                              {page.description}
                            </p>
                          </div>
                          <ArrowUpRight size={14} className="text-[#777D89]" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="px-3 py-3 text-[11px] text-[#777D89]">
                      No matching pages.
                    </p>
                  )}

                  {searchQuery.trim() && (
                    <>
                      <p className="px-2 pb-2 pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#777D89]">
                        Agents
                      </p>
                      {searchResults.agents.length > 0 ? (
                        searchResults.agents.map((agent) => (
                          <Link
                            key={agent.id}
                            to="/agents"
                            onClick={closeSearch}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[10px] font-bold text-[#6D56D2]">
                              {getInitials(agent.name)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-[#171923] dark:text-white">
                                {agent.name}
                              </span>
                              <span className="mt-1 block text-[10px] text-[#777D89]">
                                {getAgentDescription(agent)}
                              </span>
                            </span>
                            <ArrowUpRight size={14} className="text-[#777D89]" />
                          </Link>
                        ))
                      ) : (
                        <p className="px-3 py-2 text-[10px] text-[#777D89]">
                          No matching agents.
                        </p>
                      )}

                      <p className="px-2 pb-2 pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#777D89]">
                        Recent activity
                      </p>
                      {searchResults.activities.length > 0 ? (
                        searchResults.activities.map((event) => (
                          <Link
                            key={event.id}
                            to="/activity"
                            onClick={closeSearch}
                            className="block rounded-xl px-3 py-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                          >
                            <p className="truncate text-xs font-semibold text-[#171923] dark:text-white">
                              {event.message}
                            </p>
                            <p className="mt-1 text-[10px] text-[#777D89]">
                              {event.type}
                            </p>
                          </Link>
                        ))
                      ) : (
                        <p className="px-3 py-2 text-[10px] text-[#777D89]">
                          No matching activity.
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div className="border-t border-[#DDDAD1] px-4 py-3 dark:border-[#363A49]">
                  <p className="text-[9px] text-[#777D89]">
                    Search across your workspace
                  </p>
                </div>
              </div>
            </>
          )}

          {notificationOpen && (
            <>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationOpen(false)}
                className="fixed inset-0 z-40 cursor-default"
              />
              <div className="absolute right-5 top-[68px] z-50 w-[min(360px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-[#DDDAD1] bg-[#F5F3ED] shadow-[0_24px_80px_rgba(20,20,30,0.18)] dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center justify-between border-b border-[#DDDAD1] px-5 py-4 dark:border-[#363A49]">
                  <div>
                    <p className="text-xs font-semibold text-[#171923] dark:text-white">
                      Notifications
                    </p>
                    <p className="mt-1 text-[10px] text-[#777D89]">
                      Workspace attention indicators
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E47745]/10 px-2.5 py-1 text-[9px] font-bold text-[#C85E30] dark:text-[#FFAA7F]">
                    {attentionCount} active
                  </span>
                </div>

                <div className="p-3">
                  {loading && !dashboard ? (
                    <p className="px-3 py-6 text-center text-[11px] text-[#777D89]">
                      Loading notification data...
                    </p>
                  ) : attentionCount === 0 ? (
                    <div className="px-3 py-7 text-center">
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#6D56D2]/10 text-[#6D56D2]">
                        <Check size={20} />
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#171923] dark:text-white">
                        All clear
                      </p>
                      <p className="mt-1 text-[10px] leading-5 text-[#777D89]">
                        No blocked payments or failed or incomplete recent
                        evaluations are currently reported.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {blockedPayments > 0 && (
                        <Link
                          to="/activity"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E47745]/10 text-[#E47745]">
                            <ShieldAlert size={17} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#171923] dark:text-white">
                              Blocked payments
                            </span>
                            <span className="mt-1 block text-[10px] leading-4 text-[#777D89]">
                              {blockedPayments} blocked payment
                              {blockedPayments === 1 ? '' : 's'} reported.
                            </span>
                          </span>
                          <ArrowUpRight size={14} className="shrink-0 text-[#777D89]" />
                        </Link>
                      )}

                      {failedRuns > 0 && (
                        <Link
                          to="/evaluations"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E47745]/10 text-[#E47745]">
                            <ShieldAlert size={17} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#171923] dark:text-white">
                              Failed evaluations
                            </span>
                            <span className="mt-1 block text-[10px] leading-4 text-[#777D89]">
                              {failedRuns} failed recent evaluation
                              {failedRuns === 1 ? '' : 's'}.
                            </span>
                          </span>
                          <ArrowUpRight size={14} className="shrink-0 text-[#777D89]" />
                        </Link>
                      )}

                      {incompleteRuns > 0 && (
                        <Link
                          to="/evaluations"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E47745]/10 text-[#E47745]">
                            <Activity size={17} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold text-[#171923] dark:text-white">
                              Incomplete evaluations
                            </span>
                            <span className="mt-1 block text-[10px] leading-4 text-[#777D89]">
                              {incompleteRuns} incomplete evaluation
                              {incompleteRuns === 1 ? '' : 's'}.
                            </span>
                          </span>
                          <ArrowUpRight size={14} className="shrink-0 text-[#777D89]" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#DDDAD1] px-4 py-3 dark:border-[#363A49]">
                  <Link
                    to="/evaluations"
                    onClick={() => setNotificationOpen(false)}
                    className="flex items-center justify-center gap-2 text-[10px] font-semibold text-[#6D56D2] hover:text-[#4E39B0] dark:text-[#A18CFF]"
                  >
                    Review evaluations
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </>
          )}
        </header>

        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
          >
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#A18CFF]">
                  AgentPit / Operations
                </span>
              </div>

              <h2 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.065em] text-[#171923] dark:text-white sm:text-4xl lg:text-[52px]">
                Know what your agents
                <br className="hidden sm:block" /> are doing.
                <span className="text-[#6D56D2] dark:text-[#A18CFF]">
                  {' '}Before they do it.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-6 text-[#454B58] dark:text-[#D0D3DC] sm:text-sm">
                One place to inspect agent behavior, test transaction
                boundaries and identify risk before deployment.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/agents/new"
                className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[11px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#5B45BD]"
              >
                <Plus size={15} />
                Register agent
              </Link>

              <Link
                to="/simulations"
                className="inline-flex items-center gap-2 rounded-full border border-[#DDDAD1] bg-white px-5 py-3 text-[11px] font-semibold text-[#20232B] transition-colors hover:border-[#6D56D2]/50 hover:bg-[#F0EDFF] hover:text-[#5B45BD] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white dark:hover:border-[#6D56D2] dark:hover:bg-[#29243D] dark:hover:text-[#B6A7FF]"
              >
                <FlaskConical size={14} />
                New simulation
              </Link>
            </div>
          </motion.div>

          {error && (
            <div
              role="alert"
              className="mt-7 flex flex-col gap-3 rounded-xl border border-[#E47745]/25 bg-[#E47745]/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert
                  size={17}
                  className="mt-0.5 shrink-0 text-[#E47745]"
                />
                <p className="text-xs leading-5 text-[#454B58] dark:text-[#D0D3DC]">
                  {error}
                </p>
              </div>

              <button
                type="button"
                disabled={refreshing}
                onClick={refreshDashboard}
                className="shrink-0 rounded-full border border-[#E47745]/30 px-4 py-2 text-[10px] font-semibold text-[#C85E30] transition-colors hover:bg-[#E47745]/10 disabled:opacity-50 dark:text-[#FFAA7F]"
              >
                {refreshing ? 'Refreshing...' : 'Retry connection'}
              </button>
            </div>
          )}

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.5 }}
            className="relative mt-10 overflow-hidden rounded-[26px] bg-[#20232B] text-white"
          >
            <div className="pointer-events-none absolute -right-24 -top-32 h-[380px] w-[380px] rounded-full bg-[#6D56D2]/25 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-40 left-[35%] h-[300px] w-[300px] rounded-full bg-[#E47745]/10 blur-[100px]" />

            <div className="relative grid lg:grid-cols-[1.2fr_0.8fr]">
              <div className="p-6 sm:p-9 lg:p-10">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/85">
                    <Gauge size={12} className="text-[#9A83FF]" />
                    System overview
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.13em] text-white/65">
                    {loading ? 'Loading workspace data' : 'Live workspace data'}
                  </span>
                </div>

                <h3 className="mt-8 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.055em] sm:text-4xl">
                  Your testing environment,
                  <span className="text-[#9A83FF]"> at a glance.</span>
                </h3>

                <p className="mt-3 max-w-lg text-xs leading-6 text-white/75 sm:text-sm">
                  Inspect registered agents, review evaluation outcomes and
                  monitor confirmed and blocked transactions from your workspace.
                </p>

                <div className="mt-9 grid max-w-xl grid-cols-2 gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/70">
                      Registered agents
                    </p>
                    <p className="mt-2 text-4xl font-semibold tracking-[-0.06em]">
                      {loading && !dashboard
                        ? '—'
                        : formatNumber(dashboard?.agents)}
                    </p>
                    <p className="mt-1 text-[10px] text-white/65">
                      In this workspace
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/70">
                      Runs executed
                    </p>
                    <p className="mt-2 text-4xl font-semibold tracking-[-0.06em]">
                      {loading && !dashboard
                        ? '—'
                        : formatNumber(dashboard?.runs)}
                    </p>
                    <p className="mt-1 text-[10px] text-white/65">
                      Recorded runs
                    </p>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/70">
                      Confirmed transactions
                    </p>
                    <p className="mt-2 text-4xl font-semibold tracking-[-0.06em] text-[#9A83FF]">
                      {loading && !dashboard
                        ? '—'
                        : formatNumber(dashboard?.confirmed_transactions)}
                    </p>
                    <p className="mt-1 text-[10px] text-white/65">
                      Confirmed by the backend
                    </p>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Link
                    to="/evaluations"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-[10px] font-bold text-[#20232B] transition-colors hover:bg-white"
                  >
                    Review evaluations
                    <ArrowUpRight size={14} />
                  </Link>

                  <Link
                    to="/agents"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Explore agents
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Stellar + AgentPit visual */}
              <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden border-t border-white/10 p-7 lg:border-l lg:border-t-0">
                <div className="relative flex aspect-square w-full max-w-[300px] items-center justify-center">
                  {/* Animated blurred Stellar glow */}
                  <motion.div
                    animate={{
                      scale: [0.92, 1.12, 0.92],
                      opacity: [0.45, 0.8, 0.45],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-[4%] z-0 flex items-center justify-center"
                  >
                    <img
                      src={stellarLogo}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full object-contain opacity-80 blur-[24px]"
                      draggable={false}
                    />
                  </motion.div>

                  {/* Visible Stellar logo */}
                  <motion.div
                    animate={{
                      scale: [1, 1.035, 1],
                      opacity: [0.82, 1, 0.82],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center"
                  >
                    <img
                      src={stellarLogo}
                      alt="Stellar"
                      className="h-[66%] w-[66%] object-contain opacity-90 drop-shadow-[0_0_22px_rgba(154,131,255,0.55)]"
                      draggable={false}
                    />
                  </motion.div>

                  {/* Soft background light */}
                  <div className="pointer-events-none absolute inset-[12%] z-[1] rounded-full bg-[#6D56D2]/20 blur-[55px]" />

                  {/* Orbital rings */}
                  <div className="absolute inset-[5%] z-[2] rounded-full border border-white/[0.08]" />
                  <div className="absolute inset-[17%] z-[2] rounded-full border border-dashed border-white/[0.13]" />
                  <div className="absolute inset-[29%] z-[2] rounded-full border border-white/[0.12]" />

                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 32,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute inset-[17%] z-[3] rounded-full border border-transparent border-t-[#9A83FF]/70"
                  />

                  {/* AgentPit stays in the foreground */}
                  <div className="absolute left-[4%] top-[24%] z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#30323D] text-[#9A83FF]">
                    <ShieldCheck size={17} />
                  </div>

                  <div className="absolute right-[4%] top-[24%] z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#30323D] text-[#E47745]">
                    <Activity size={17} />
                  </div>

                  <div className="absolute bottom-[7%] left-[23%] z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#30323D] text-[#9A83FF]">
                    <FlaskConical size={17} />
                  </div>

                  <div className="absolute bottom-[7%] right-[23%] z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#30323D] text-[#E47745]">
                    <SlidersHorizontal size={17} />
                  </div>

                  <span className="absolute left-0 top-[9%] z-20 text-[8px] font-bold tracking-[0.15em] text-white/65">
                    POLICY
                  </span>
                  <span className="absolute right-0 top-[9%] z-20 text-[8px] font-bold tracking-[0.15em] text-white/65">
                    DETECT
                  </span>
                  <span className="absolute bottom-0 left-[2%] z-20 text-[8px] font-bold tracking-[0.15em] text-white/65">
                    SIMULATE
                  </span>
                  <span className="absolute bottom-0 right-[1%] z-20 text-[8px] font-bold tracking-[0.15em] text-white/65">
                    EVALUATE
                  </span>
                </div>
              </div>
            </div>
          </motion.section>

          <section className="mt-7 grid gap-3 sm:grid-cols-3">
            {metricItems.map((metric, index) => {
              const Icon = metric.icon

              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + index * 0.07 }}
                  className="flex items-center gap-4 border-b border-[#DDDAD1] py-5 dark:border-[#303442] sm:border-b-0 sm:border-r sm:last:border-r-0 sm:pr-5"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${metric.color}12`,
                      color: metric.color,
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] text-[#555B68] dark:text-[#C0C4D0]">
                      {metric.label}
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-semibold tracking-[-0.05em] text-[#171923] dark:text-white">
                        {loading && !dashboard ? '—' : metric.value}
                      </span>
                      <span className="text-[9px] text-[#626775] dark:text-[#C0C4D0]">
                        {metric.detail}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    size={15}
                    className="text-[#777D89] dark:text-[#AEB3C1]"
                  />
                </motion.div>
              )
            })}
          </section>

          <div className="mt-12 grid gap-10 xl:grid-cols-[1.35fr_0.75fr]">
            <section>
              <SectionHeading
                eyebrow="01 / Operational feed"
                title="What happened recently"
                action={
                  <Link
                    to="/activity"
                    className="inline-flex items-center gap-2 text-[10px] font-semibold text-[#6D56D2] transition-colors hover:text-[#4E39B0] dark:text-[#A18CFF] dark:hover:text-white"
                  >
                    Full activity
                    <ArrowUpRight size={14} />
                  </Link>
                }
              />

              <div className="mt-6 border-t border-[#DDDAD1] dark:border-[#303442]">
                {loading && activities.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#626775] dark:text-[#C0C4D0]">
                    Loading recent activity...
                  </p>
                )}

                {!loading && activities.length === 0 && (
                  <div className="py-8 text-center">
                    <Activity size={22} className="mx-auto text-[#777D89]" />
                    <p className="mt-3 text-xs font-semibold text-[#171923] dark:text-white">
                      No activity yet
                    </p>
                    <p className="mt-1 text-[10px] text-[#626775] dark:text-[#C0C4D0]">
                      Events will appear here as your agents run.
                    </p>
                  </div>
                )}

                {activities.map((event, index) => {
                  const presentation = getActivityPresentation(event)
                  const Icon = presentation.icon

                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.07 }}
                      className="group flex items-center gap-4 border-b border-[#DDDAD1] py-5 transition-colors hover:bg-[#ECEAE3]/70 dark:border-[#303442] dark:hover:bg-[#1B1E28]"
                    >
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-[#252936]">
                        <Icon
                          size={17}
                          style={{ color: presentation.color }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#171923] dark:text-white">
                          {event.message}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-[#555B68] dark:text-[#C0C4D0]">
                          {event.type}
                        </p>
                      </div>

                      <div className="hidden text-right sm:block">
                        <p className="text-[10px] text-[#555B68] dark:text-[#C0C4D0]">
                          {formatTime(event.created_at)}
                        </p>
                      </div>

                      <span
                        className="rounded-full px-3 py-1.5 text-[9px] font-semibold"
                        style={{
                          color: presentation.color,
                          backgroundColor: `${presentation.color}12`,
                        }}
                      >
                        {presentation.label}
                      </span>

                      <ArrowUpRight
                        size={14}
                        className="hidden text-[#777D89] transition-colors group-hover:text-[#6D56D2] dark:text-[#AEB3C1] dark:group-hover:text-[#A18CFF] sm:block"
                      />
                    </motion.div>
                  )
                })}
              </div>

              <div className="mt-8 overflow-hidden rounded-[20px] border border-[#E47745]/25 bg-[#E47745]/[0.045] dark:bg-[#E47745]/[0.08]">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
                      <ShieldAlert size={19} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-[#171923] dark:text-white">
                          Attention required
                        </p>
                        <span className="rounded-full bg-[#E47745]/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#C85E30] dark:text-[#FFAA7F]">
                          {dashboard ? attentionCount : '—'} indicators
                        </span>
                      </div>

                      <p className="mt-2 max-w-md text-[11px] leading-5 text-[#454B58] dark:text-[#D0D3DC]">
                        {dashboard
                          ? attentionCount > 0
                            ? 'Recent failed or incomplete evaluations and blocked payments were reported. Review the corresponding records before considering deployment.'
                            : 'No blocked payments or failed and incomplete recent evaluations are currently reported in the available dashboard data.'
                          : 'Attention indicators will appear when dashboard data is available.'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/evaluations"
                    className="inline-flex shrink-0 items-center gap-2 text-[10px] font-bold text-[#C85E30] transition-colors hover:text-[#A84924] dark:text-[#FFAA7F] dark:hover:text-white"
                  >
                    Inspect evaluations
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </section>

            <div className="space-y-10">
              <section>
                <SectionHeading
                  eyebrow="02 / Agent directory"
                  title="Your agents"
                  action={
                    <Link
                      to="/agents"
                      className="text-[10px] font-semibold text-[#6D56D2] transition-colors hover:text-[#4E39B0] dark:text-[#A18CFF] dark:hover:text-white"
                    >
                      View all
                    </Link>
                  }
                />

                <div className="mt-6 border-t border-[#DDDAD1] dark:border-[#303442]">
                  {loading && agents.length === 0 && (
                    <p className="py-8 text-center text-xs text-[#626775] dark:text-[#C0C4D0]">
                      Loading registered agents...
                    </p>
                  )}

                  {!loading && agents.length === 0 && (
                    <div className="py-8 text-center">
                      <Bot size={22} className="mx-auto text-[#777D89]" />
                      <p className="mt-3 text-xs font-semibold text-[#171923] dark:text-white">
                        No registered agents
                      </p>
                      <p className="mt-1 text-[10px] text-[#626775] dark:text-[#C0C4D0]">
                        Register an agent to get started.
                      </p>
                    </div>
                  )}

                  {agents.slice(0, 5).map((agent, index) => {
                    const result = getAgentResult(agent)

                    return (
                      <motion.div
                        key={agent.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + index * 0.07 }}
                        className="flex items-center gap-3 border-b border-[#DDDAD1] py-4 dark:border-[#303442]"
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold text-white"
                          style={{
                            backgroundColor:
                              index % 2 === 0 ? '#6D56D2' : '#E47745',
                          }}
                        >
                          {getInitials(agent.name)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold text-[#171923] dark:text-white">
                            {agent.name}
                          </p>
                          <p className="mt-1 truncate text-[9px] text-[#555B68] dark:text-[#C0C4D0]">
                            {getAgentDescription(agent)}
                          </p>
                          {agent.is_fixture && (
                            <span className="mt-1 inline-flex rounded-full bg-[#E47745]/10 px-2 py-0.5 text-[8px] font-semibold text-[#C85E30] dark:text-[#FFAA7F]">
                              Reference fixture
                            </span>
                          )}
                        </div>

                        <div className="text-right">
                          <p
                            className="text-[9px] font-semibold"
                            style={{ color: result.color }}
                          >
                            {result.label}
                          </p>
                          <p className="mt-1 text-[9px] text-[#555B68] dark:text-[#C0C4D0]">
                            Latest run
                          </p>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                <Link
                  to="/agents/new"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-[#BDB9AE] py-3 text-[10px] font-semibold text-[#454B58] transition-all hover:border-[#6D56D2] hover:bg-[#6D56D2]/[0.04] hover:text-[#4E39B0] dark:border-[#55596A] dark:text-[#E0E2E9] dark:hover:border-[#9A83FF] dark:hover:bg-[#6D56D2]/10 dark:hover:text-[#C1B6FF]"
                >
                  <Plus size={14} />
                  Add another agent
                </Link>
              </section>

              <section className="relative overflow-hidden rounded-[22px] bg-[#6D56D2] p-6 text-white">
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10" />

                <div className="relative z-10">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Zap size={19} />
                  </div>

                  <p className="mt-6 text-lg font-semibold tracking-[-0.04em]">
                    Test before you trust.
                  </p>

                  <p className="mt-2 max-w-[260px] text-[11px] leading-5 text-white/85">
                    Create a controlled scenario and discover how your
                    agent responds when conditions change.
                  </p>

                  <Link
                    to="/simulations"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-[10px] font-bold text-[#20232B] transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    Open simulation lab
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </section>
            </div>
          </div>

          <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-[#DDDAD1] py-6 dark:border-[#303442] sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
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
              <span className="text-[10px] text-[#555B68] dark:text-[#C0C4D0]">
                Autonomous payment testing
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${error && !dashboard ? 'bg-[#E47745]' : 'bg-[#6D56D2]'
                  }`}
              />
              <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#555B68] dark:text-[#C0C4D0]">
                {loading
                  ? 'Loading workspace'
                  : error
                    ? 'Partial API data'
                    : 'Connected to workspace API'}
              </span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default DashboardPage

