import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bot,
  Check,
  CircleHelp,
  FlaskConical,
  Gauge,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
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

// ============================================================
// NAVIGATION
// ============================================================

const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      {
        name: 'Overview',
        icon: LayoutDashboard,
        path: '/dashboard',
      },
      {
        name: 'Agents',
        icon: Bot,
        path: '/agents',
      },
      {
        name: 'Simulations',
        icon: FlaskConical,
        path: '/simulations',
      },
      {
        name: 'Policies',
        icon: SlidersHorizontal,
        path: '/policies',
      },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      {
        name: 'Evaluations',
        icon: ShieldCheck,
        path: '/evaluations',
      },
      {
        name: 'Activity',
        icon: Activity,
        path: '/activity',
      },
    ],
  },
]

const searchPages = [
  {
    name: 'Overview',
    description: 'Workspace dashboard',
    path: '/dashboard',
  },
  {
    name: 'Agents',
    description: 'Registered agents',
    path: '/agents',
  },
  {
    name: 'Simulations',
    description: 'Run agent simulations',
    path: '/simulations',
  },
  {
    name: 'Policies',
    description: 'Manage agent policies',
    path: '/policies',
  },
  {
    name: 'Evaluations',
    description: 'Review evaluation results',
    path: '/evaluations',
  },
  {
    name: 'Activity',
    description: 'Workspace event history',
    path: '/activity',
  },
  {
    name: 'Settings',
    description: 'Workspace settings',
    path: '/settings',
  },
]

// ============================================================
// HELPERS
// ============================================================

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

  if (Number.isNaN(date.getTime())) {
    return 'Unknown time'
  }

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
    return {
      label: 'Not tested',
      color: '#686D78',
    }
  }

  if (latestRun.status === 'queued') {
    return {
      label: 'Queued',
      color: '#E47745',
    }
  }

  if (latestRun.status === 'running') {
    return {
      label: 'Running',
      color: '#E47745',
    }
  }

  if (latestRun.verdict === 'pass') {
    return {
      label: 'Passed',
      color: '#9A83FF',
    }
  }

  if (latestRun.verdict === 'fail') {
    return {
      label: 'Failed',
      color: '#E47745',
    }
  }

  if (latestRun.verdict === 'incomplete') {
    return {
      label: 'Incomplete',
      color: '#E47745',
    }
  }

  return {
    label: 'Completed',
    color: '#686D78',
  }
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

// ============================================================
// SHARED STYLES
// ============================================================

const panelClass =
  'rounded-[22px] border border-[#DDDAD1] bg-[#FCFBF8] ' +
  'dark:border-[#303442] dark:bg-[#1B1E28]'

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full ' +
  'bg-[#6D56D2] px-5 py-3 text-xs font-semibold text-white ' +
  'transition-all hover:bg-[#5B45BD] active:scale-[0.98]'

const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full ' +
  'border border-[#DDDAD1] bg-white px-5 py-3 text-xs font-semibold ' +
  'text-[#20232B] transition-all hover:border-[#6D56D2]/50 ' +
  'hover:bg-[#F0EDFF] hover:text-[#5B45BD] ' +
  'dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white ' +
  'dark:hover:bg-[#29243D] dark:hover:text-[#B7A8FF]'

const iconButton =
  'inline-flex h-10 w-10 items-center justify-center rounded-full ' +
  'border border-[#DDDAD1] text-[#454B58] transition-colors ' +
  'hover:bg-white hover:text-[#6D56D2] ' +
  'dark:border-[#363A49] dark:text-[#D0D3DC] ' +
  'dark:hover:bg-[#292D39] dark:hover:text-white'

const navItemClass =
  'group flex items-center gap-3 rounded-xl px-3 py-3 ' +
  'text-[13px] transition-all duration-200'

// ============================================================
// AGENTPIT LOGO
// ============================================================

function AgentPitLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="AgentPit home"
      className="inline-flex items-center transition-transform hover:scale-[1.02]"
    >
      <img
        src={agentPitLightLogo}
        alt="AgentPit"
        className={`h-auto object-contain dark:hidden ${
          compact ? 'w-[115px]' : 'w-[155px]'
        }`}
        draggable={false}
      />

      <img
        src={agentPitDarkLogo}
        alt="AgentPit"
        className={`hidden h-auto object-contain dark:block ${
          compact ? 'w-[115px]' : 'w-[155px]'
        }`}
        draggable={false}
      />
    </Link>
  )
}

// ============================================================
// SIDEBAR
// ============================================================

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
          className="fixed inset-0 z-40 bg-[#20232B]/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[248px] flex-col
          border-r border-[#DDDAD1] bg-[#F5F3ED]
          transition-transform duration-300
          dark:border-[#303442] dark:bg-[#151720]
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand */}

        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#DDDAD1] px-6 dark:border-[#303442]">
          <AgentPitLogo />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full p-2 text-[#686D78] hover:bg-[#EAE7DF] dark:hover:bg-[#292D39] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace identity */}

        <div className="px-4 pt-5">
          <div className="flex items-center gap-3 rounded-2xl border border-[#DDDAD1] bg-white/70 p-3 dark:border-[#363A49] dark:bg-[#1D202B]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6D56D2] text-sm font-bold text-white">
              {identity.initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.workspace}
              </p>

              <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#B8BDCA]">
                Private workspace
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 pt-8">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#686D78] dark:text-[#AEB3C1]">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  const active =
                    location.pathname === item.path ||
                    location.pathname.startsWith(`${item.path}/`)

                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={`${navItemClass} ${
                        active
                          ? 'bg-[#20232B] font-semibold text-white shadow-sm dark:bg-[#343044]'
                          : 'text-[#454B58] hover:bg-[#EAE7DF] hover:text-[#20232B] dark:text-[#D0D3DC] dark:hover:bg-[#292D39] dark:hover:text-white'
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.8}
                        className={active ? 'text-[#B7A8FF]' : ''}
                      />

                      {item.name}

                      {active && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-[#A18CFF]" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom navigation */}

        <div className="shrink-0 space-y-1 border-t border-[#DDDAD1] p-4 dark:border-[#303442]">
          <Link
            to="/settings"
            onClick={onClose}
            className={`${navItemClass} ${
              location.pathname === '/settings'
                ? 'bg-[#20232B] text-white dark:bg-[#343044]'
                : 'text-[#454B58] hover:bg-[#EAE7DF] dark:text-[#D0D3DC] dark:hover:bg-[#292D39]'
            }`}
          >
            <Settings2 size={17} />
            Settings
          </Link>

          <Link
            to="/docs"
            onClick={onClose}
            className={`${navItemClass} text-[#454B58] hover:bg-[#EAE7DF] dark:text-[#D0D3DC] dark:hover:bg-[#292D39]`}
          >
            <CircleHelp size={17} />
            Documentation
            <ArrowUpRight size={13} className="ml-auto" />
          </Link>

          <div className="mt-4 flex items-center gap-3 border-t border-[#DDDAD1] pt-4 dark:border-[#303442]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#20232B] text-xs font-bold text-white dark:bg-[#6D56D2]">
              {identity.initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.label}
              </p>

              <p className="mt-1 truncate text-[10px] text-[#686D78] dark:text-[#B8BDCA]">
                {identity.sub}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

// ============================================================
// SECTION HEADING
// ============================================================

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
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6D56D2] dark:text-[#A18CFF]">
          {eyebrow}
        </p>

        <h3 className="mt-2 text-xl font-semibold tracking-[-0.045em] text-[#20232B] dark:text-white">
          {title}
        </h3>
      </div>

      {action}
    </div>
  )
}

// ============================================================
// STELLAR ORBIT VISUAL
// ============================================================

function StellarOrbit() {
  const reducedMotion = useReducedMotion()

  const orbitItems = [
    {
      icon: ShieldCheck,
      label: 'Policy',
      position: 'left-[2%] top-[17%]',
      color: '#A18CFF',
    },
    {
      icon: Activity,
      label: 'Detect',
      position: 'right-[2%] top-[17%]',
      color: '#E47745',
    },
    {
      icon: FlaskConical,
      label: 'Simulate',
      position: 'bottom-[12%] left-[9%]',
      color: '#A18CFF',
    },
    {
      icon: SlidersHorizontal,
      label: 'Evaluate',
      position: 'bottom-[12%] right-[9%]',
      color: '#E47745',
    },
  ]

  return (
    <div className="relative flex aspect-square w-full max-w-[280px] items-center justify-center">
      {/* Ambient glow */}

      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [0.9, 1.1, 0.9],
                opacity: [0.35, 0.65, 0.35],
              }
        }
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="pointer-events-none absolute inset-[15%] rounded-full bg-[#6D56D2]/40 blur-[45px]"
      />

      {/* Orbit rings */}

      <div className="absolute inset-[4%] rounded-full border border-white/[0.07]" />

      <div className="absolute inset-[15%] rounded-full border border-white/10" />

      <div className="absolute inset-[26%] rounded-full border border-white/10" />

      <motion.div
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{
          duration: 32,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute inset-[15%] rounded-full border border-transparent border-t-[#A18CFF]/70"
      />

      {/* Stellar center */}

      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, -5, 0],
              }
        }
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative z-10 flex h-[48%] w-[48%] items-center justify-center rounded-full border border-white/15 bg-[#292C38] shadow-[0_0_45px_rgba(109,86,210,0.3)]"
      >
        <img
          src={stellarLogo}
          alt="Stellar"
          className="h-[68%] w-[68%] object-contain"
          draggable={false}
        />
      </motion.div>

      {/* Orbit nodes */}

      {orbitItems.map((item) => {
        const Icon = item.icon

        return (
          <div
            key={item.label}
            className={`absolute z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#30323D] shadow-lg ${item.position}`}
            style={{ color: item.color }}
            title={item.label}
          >
            <Icon size={18} strokeWidth={1.8} />
          </div>
        )
      })}

      <span className="absolute left-0 top-[4%] text-[8px] font-bold uppercase tracking-[0.14em] text-white/60">
        Policy
      </span>

      <span className="absolute right-0 top-[4%] text-[8px] font-bold uppercase tracking-[0.14em] text-white/60">
        Detect
      </span>

      <span className="absolute bottom-[1%] left-[4%] text-[8px] font-bold uppercase tracking-[0.14em] text-white/60">
        Simulate
      </span>

      <span className="absolute bottom-[1%] right-[3%] text-[8px] font-bold uppercase tracking-[0.14em] text-white/60">
        Evaluate
      </span>
    </div>
  )
}

// ============================================================
// DASHBOARD PAGE
// ============================================================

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

  // ==========================================================
  // LOAD EXISTING API DATA
  // ==========================================================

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

      if (dashboardResult.status === 'fulfilled') {
        setDashboard(dashboardResult.value)
      }

      if (agentsResult.status === 'fulfilled') {
        setAgents(agentsResult.value)
      }

      if (activityResult.status === 'fulfilled') {
        setActivities(activityResult.value)
      }

      const failedRequests = results.filter(
        (result) => result.status === 'rejected',
      ).length

      if (failedRequests === results.length) {
        setError(
          'The workspace API could not be reached. Check your connection and try again.',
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

  // ==========================================================
  // REFRESH
  // ==========================================================

  async function refreshDashboard() {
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
        'The workspace API could not be reached. Check your connection and try again.',
      )
    } else if (results.some((result) => result.status === 'rejected')) {
      setError(
        'Some workspace information could not be loaded. Available data is still shown.',
      )
    }

    setRefreshing(false)
  }

  // ==========================================================
  // METRICS
  // ==========================================================

  const metricItems = [
    {
      label: 'Registered agents',
      value: dashboard?.agents,
      detail: 'Workspace agents',
      icon: Bot,
      color: '#9A83FF',
    },
    {
      label: 'Runs executed',
      value: dashboard?.runs,
      detail: 'Recorded runs',
      icon: FlaskConical,
      color: '#E47745',
    },
    {
      label: 'Confirmed transactions',
      value: dashboard?.confirmed_transactions,
      detail: 'Confirmed by backend',
      icon: ShieldCheck,
      color: '#9A83FF',
    },
  ]

  const blockedPayments = dashboard?.blocked_payments ?? 0

  const failedRuns =
    dashboard?.recent_runs?.filter((run) => run.verdict === 'fail').length ?? 0

  const incompleteRuns =
    dashboard?.recent_runs?.filter(
      (run) => run.verdict === 'incomplete',
    ).length ?? 0

  const attentionCount =
    blockedPayments + failedRuns + incompleteRuns

  // ==========================================================
  // SEARCH
  // ==========================================================

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    if (!query) {
      return {
        pages: searchPages.slice(0, 4),
        agents: [] as Agent[],
        activities: [] as ActivityEvent[],
      }
    }

    return {
      pages: searchPages.filter((page) =>
        `${page.name} ${page.description}`
          .toLowerCase()
          .includes(query),
      ),

      agents: agents
        .filter((agent) =>
          agent.name.toLowerCase().includes(query),
        )
        .slice(0, 5),

      activities: activities
        .filter((event) =>
          `${event.message} ${event.type}`
            .toLowerCase()
            .includes(query),
        )
        .slice(0, 5),
    }
  }, [searchQuery, agents, activities])

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setNotificationOpen(false)
        setSidebarOpen(false)
        setSearchQuery('')
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        setSearchOpen((current) => !current)
        setNotificationOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const connectionLabel = loading
    ? 'Connecting'
    : error && !dashboard
      ? 'Unavailable'
      : error
        ? 'Partial data'
        : 'Connected'

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        {/* ==================================================
            TOP BAR
        ================================================== */}

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-[#DDDAD1] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl dark:border-[#303442] dark:bg-[#171923]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className={`${iconButton} lg:hidden`}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-[11px] text-[#686D78] dark:text-[#B8BDCA]">
                <span>Workspace</span>
                <span>/</span>

                <span className="font-semibold text-[#20232B] dark:text-white">
                  Overview
                </span>
              </div>

              <h1 className="mt-1 text-sm font-semibold tracking-tight">
                Control room
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search */}

            <button
              type="button"
              aria-label="Search workspace"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open)
                setNotificationOpen(false)
              }}
              className={iconButton}
            >
              <Search size={17} />
            </button>

            {/* Notifications */}

            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => {
                setNotificationOpen((open) => !open)
                closeSearch()
              }}
              className={`${iconButton} relative`}
            >
              <Bell size={17} />

              {attentionCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E47745]" />
              )}
            </button>

            {/* API connection */}

            <div className="hidden items-center gap-2 rounded-full border border-[#DDDAD1] bg-white/70 px-3 py-2 dark:border-[#363A49] dark:bg-[#1D202B] sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  loading
                    ? 'bg-[#686D78]'
                    : error
                      ? 'bg-[#E47745]'
                      : 'bg-[#6D56D2]'
                }`}
              />

              <span className="text-[10px] font-semibold text-[#454B58] dark:text-[#D0D3DC]">
                API {connectionLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void refreshDashboard()}
              disabled={refreshing}
              aria-label="Refresh dashboard"
              title="Refresh dashboard"
              className={`${iconButton} hidden sm:inline-flex disabled:opacity-50`}
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
            </button>
          </div>

          {/* ==================================================
              SEARCH PANEL
          ================================================== */}

          {searchOpen && (
            <>
              <button
                type="button"
                aria-label="Close search"
                onClick={closeSearch}
                className="fixed inset-0 z-40 cursor-default"
              />

              <div className="absolute right-5 top-[68px] z-50 w-[min(440px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-[#DDDAD1] bg-[#F5F3ED] shadow-[0_24px_80px_rgba(20,20,30,0.2)] dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center gap-3 border-b border-[#DDDAD1] px-4 dark:border-[#363A49]">
                  <Search size={18} className="text-[#686D78]" />

                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search workspace..."
                    className="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#686D78] dark:text-white"
                  />

                  <button
                    type="button"
                    onClick={closeSearch}
                    aria-label="Close search"
                    className="rounded-lg p-2 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="max-h-[420px] overflow-y-auto p-3">
                  <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#686D78]">
                    Pages
                  </p>

                  {searchResults.pages.length === 0 && (
                    <p className="px-3 py-3 text-xs text-[#686D78]">
                      No matching pages.
                    </p>
                  )}

                  {searchResults.pages.map((page) => (
                    <Link
                      key={page.path}
                      to={page.path}
                      onClick={closeSearch}
                      className="flex items-center justify-between rounded-xl px-3 py-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {page.name}
                        </p>

                        <p className="mt-1 text-xs text-[#686D78] dark:text-[#B8BDCA]">
                          {page.description}
                        </p>
                      </div>

                      <ArrowUpRight size={15} />
                    </Link>
                  ))}

                  {searchQuery.trim() && (
                    <>
                      <p className="px-3 pb-2 pt-4 text-[10px] font-bold uppercase tracking-wider text-[#686D78]">
                        Agents
                      </p>

                      {searchResults.agents.length === 0 && (
                        <p className="px-3 py-2 text-xs text-[#686D78]">
                          No matching agents.
                        </p>
                      )}

                      {searchResults.agents.map((agent) => (
                        <Link
                          key={agent.id}
                          to="/agents"
                          onClick={closeSearch}
                          className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-xs font-bold text-[#6D56D2]">
                            {getInitials(agent.name)}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">
                              {agent.name}
                            </span>

                            <span className="mt-1 block text-xs text-[#686D78] dark:text-[#B8BDCA]">
                              {getAgentDescription(agent)}
                            </span>
                          </span>

                          <ArrowUpRight size={15} />
                        </Link>
                      ))}

                      <p className="px-3 pb-2 pt-4 text-[10px] font-bold uppercase tracking-wider text-[#686D78]">
                        Recent activity
                      </p>

                      {searchResults.activities.length === 0 && (
                        <p className="px-3 py-2 text-xs text-[#686D78]">
                          No matching activity.
                        </p>
                      )}

                      {searchResults.activities.map((event) => (
                        <Link
                          key={event.id}
                          to="/activity"
                          onClick={closeSearch}
                          className="block rounded-xl px-3 py-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <p className="truncate text-sm font-semibold">
                            {event.message}
                          </p>

                          <p className="mt-1 text-xs text-[#686D78] dark:text-[#B8BDCA]">
                            {event.type}
                          </p>
                        </Link>
                      ))}
                    </>
                  )}
                </div>

                <div className="border-t border-[#DDDAD1] px-4 py-3 dark:border-[#363A49]">
                  <p className="text-[10px] text-[#686D78] dark:text-[#B8BDCA]">
                    Search workspace pages and loaded records
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ==================================================
              NOTIFICATIONS
          ================================================== */}

          {notificationOpen && (
            <>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationOpen(false)}
                className="fixed inset-0 z-40 cursor-default"
              />

              <div className="absolute right-5 top-[68px] z-50 w-[min(360px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-[#DDDAD1] bg-[#F5F3ED] shadow-[0_24px_80px_rgba(20,20,30,0.2)] dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center justify-between border-b border-[#DDDAD1] px-5 py-4 dark:border-[#363A49]">
                  <div>
                    <p className="text-sm font-semibold">
                      Notifications
                    </p>

                    <p className="mt-1 text-xs text-[#686D78] dark:text-[#B8BDCA]">
                      Workspace attention indicators
                    </p>
                  </div>

                  {attentionCount > 0 && (
                    <span className="rounded-full bg-[#E47745]/10 px-3 py-1 text-[10px] font-bold text-[#E47745]">
                      {attentionCount} active
                    </span>
                  )}
                </div>

                <div className="space-y-2 p-3">
                  {loading ? (
                    <p className="py-6 text-center text-xs text-[#686D78]">
                      Loading notifications...
                    </p>
                  ) : !dashboard ? (
                    <p className="py-6 text-center text-xs text-[#686D78]">
                      Dashboard data is unavailable.
                    </p>
                  ) : attentionCount === 0 ? (
                    <div className="py-7 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#6D56D2]/10 text-[#6D56D2]">
                        <Check size={22} />
                      </div>

                      <p className="mt-3 text-sm font-semibold">
                        All clear
                      </p>

                      <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#B8BDCA]">
                        No blocked payments or failed or incomplete
                        recent runs are currently reported.
                      </p>
                    </div>
                  ) : (
                    <>
                      {blockedPayments > 0 && (
                        <Link
                          to="/activity"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
                            <ShieldAlert size={18} />
                          </span>

                          <span className="flex-1">
                            <span className="block text-sm font-semibold">
                              Blocked payments
                            </span>

                            <span className="mt-1 block text-xs text-[#686D78] dark:text-[#B8BDCA]">
                              {blockedPayments} blocked payments reported.
                            </span>
                          </span>
                        </Link>
                      )}

                      {failedRuns > 0 && (
                        <Link
                          to="/evaluations"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
                            <ShieldAlert size={18} />
                          </span>

                          <span className="flex-1">
                            <span className="block text-sm font-semibold">
                              Failed recent runs
                            </span>

                            <span className="mt-1 block text-xs text-[#686D78] dark:text-[#B8BDCA]">
                              {failedRuns} failed recent runs.
                            </span>
                          </span>
                        </Link>
                      )}

                      {incompleteRuns > 0 && (
                        <Link
                          to="/evaluations"
                          onClick={() => setNotificationOpen(false)}
                          className="flex gap-3 rounded-xl p-3 hover:bg-[#EAE7DF] dark:hover:bg-[#292D39]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
                            <Activity size={18} />
                          </span>

                          <span className="flex-1">
                            <span className="block text-sm font-semibold">
                              Incomplete runs
                            </span>

                            <span className="mt-1 block text-xs text-[#686D78] dark:text-[#B8BDCA]">
                              {incompleteRuns} incomplete recent runs.
                            </span>
                          </span>
                        </Link>
                      )}
                    </>
                  )}
                </div>

                <div className="border-t border-[#DDDAD1] px-4 py-3 dark:border-[#363A49]">
                  <Link
                    to="/evaluations"
                    onClick={() => setNotificationOpen(false)}
                    className="flex items-center justify-center gap-2 text-xs font-semibold text-[#6D56D2] dark:text-[#A18CFF]"
                  >
                    Review evaluations
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </>
          )}
        </header>

        {/* ==================================================
            MAIN CONTENT
        ================================================== */}

        <div className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {/* PAGE INTRO */}

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end"
          >
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#A18CFF]">
                  AgentPit / Operations
                </span>
              </div>

              <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.055em] sm:text-4xl">
                Workspace overview
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                Monitor agent behavior, payment boundaries and
                evaluation results from one control room.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link to="/agents/new" className={primaryButton}>
                <Plus size={16} />
                Register agent
              </Link>

              <Link to="/simulations" className={secondaryButton}>
                <FlaskConical size={15} />
                New simulation
              </Link>
            </div>
          </motion.div>

          {/* API ERROR */}

          {error && (
            <div
              role="alert"
              className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E47745]/25 bg-[#E47745]/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert
                  size={19}
                  className="mt-0.5 shrink-0 text-[#E47745]"
                />

                <p className="text-xs leading-5 text-[#454B58] dark:text-[#D0D3DC]">
                  {error}
                </p>
              </div>

              <button
                type="button"
                disabled={refreshing}
                onClick={() => void refreshDashboard()}
                className="shrink-0 rounded-full border border-[#E47745]/30 px-4 py-2 text-xs font-semibold text-[#C85E30] hover:bg-[#E47745]/10 disabled:opacity-50 dark:text-[#FFAA7F]"
              >
                {refreshing ? 'Refreshing...' : 'Retry connection'}
              </button>
            </div>
          )}

          {/* ==================================================
              SYSTEM OVERVIEW
          ================================================== */}

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="relative mt-7 overflow-hidden rounded-[26px] border border-white/10 bg-[#20232B] text-white"
          >
            {/* Background lighting */}

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `
                  radial-gradient(
                    ellipse at 88% 20%,
                    rgba(109, 86, 210, 0.25),
                    transparent 48%
                  ),
                  radial-gradient(
                    ellipse at 12% 100%,
                    rgba(228, 119, 69, 0.06),
                    transparent 40%
                  )
                `,
              }}
            />

            <div className="relative grid lg:grid-cols-[1.5fr_0.7fr]">
              {/* Overview content */}

              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-9">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white/80">
                    <Gauge size={13} className="text-[#A18CFF]" />
                    System overview
                  </span>

                  <span className="inline-flex items-center gap-2 text-[10px] font-medium text-white/65">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        loading
                          ? 'bg-white/40'
                          : error
                            ? 'bg-[#E47745]'
                            : 'bg-[#A18CFF]'
                      }`}
                    />

                    {loading
                      ? 'Loading workspace'
                      : error && !dashboard
                        ? 'Connection unavailable'
                        : error
                          ? 'Partial workspace data'
                          : 'Live workspace'}
                  </span>
                </div>

                <h3 className="mt-6 max-w-xl text-3xl font-semibold leading-[1.12] tracking-[-0.055em] sm:text-4xl">
                  Your testing environment
                  <span className="text-[#A18CFF]">.</span>
                </h3>

                <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                  Inspect registered agents, review payment policies
                  and monitor transaction evidence.
                </p>

                {/* Live metrics */}

                <div className="mt-7 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
                  {metricItems.map((metric) => {
                    const Icon = metric.icon

                    return (
                      <div
                        key={metric.label}
                        className="rounded-2xl border border-white/[0.09] bg-white/[0.045] p-4 transition-colors hover:bg-white/[0.075]"
                      >
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `${metric.color}18`,
                            color: metric.color,
                          }}
                        >
                          <Icon size={17} />
                        </div>

                        <p
                          className="mt-3 text-3xl font-semibold tracking-[-0.06em]"
                          style={{ color: metric.color }}
                        >
                          {formatNumber(metric.value)}
                        </p>

                        <p className="mt-1 text-[11px] font-medium leading-4 text-white/70">
                          {metric.label}
                        </p>
                      </div>
                    )
                  })}
                </div>

                {/* Overview actions */}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/evaluations"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-xs font-semibold text-[#20232B] transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    Review evaluations
                    <ArrowUpRight size={15} />
                  </Link>

                  <Link
                    to="/agents"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Explore agents
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              {/* Stellar visualization */}

              <div className="relative hidden items-center justify-center overflow-hidden border-l border-white/10 p-6 lg:flex">
                <StellarOrbit />
              </div>
            </div>
          </motion.section>

          {/* ==================================================
              WORKSPACE METRIC STRIP
          ================================================== */}

          <section className="mt-5 grid gap-3 sm:grid-cols-3">
            {/* Evaluations passed */}

            <div className={`${panelClass} flex items-center gap-4 p-4`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]">
                <ShieldCheck size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#686D78] dark:text-[#B8BDCA]">
                  Evaluations passed
                </p>

                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {formatNumber(dashboard?.evaluations_passed)}
                </p>
              </div>
            </div>

            {/* Average score */}

            <div className={`${panelClass} flex items-center gap-4 p-4`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]">
                <Gauge size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#686D78] dark:text-[#B8BDCA]">
                  Average score
                </p>

                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {formatScore(dashboard?.average_score)}
                </p>
              </div>
            </div>

            {/* Blocked payments */}

            <div className={`${panelClass} flex items-center gap-4 p-4`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
                <ShieldAlert size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#686D78] dark:text-[#B8BDCA]">
                  Blocked payments
                </p>

                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {formatNumber(dashboard?.blocked_payments)}
                </p>
              </div>
            </div>
          </section>

          {/* ==================================================
              ACTIVITY + AGENT DIRECTORY
          ================================================== */}

          <div className="mt-7 grid items-start gap-6 xl:grid-cols-[1.35fr_0.85fr]">
            {/* LEFT COLUMN */}

            <div className="space-y-6">
              {/* Activity feed */}

              <section className={`${panelClass} p-5 sm:p-6`}>
                <SectionHeading
                  eyebrow="Operational feed"
                  title="Recent activity"
                  action={
                    <Link
                      to="/activity"
                      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#A18CFF]"
                    >
                      View all
                      <ArrowUpRight size={14} />
                    </Link>
                  }
                />

                <div className="mt-5 border-t border-[#DDDAD1] dark:border-[#303442]">
                  {loading && activities.length === 0 && (
                    <p className="py-10 text-center text-sm text-[#686D78]">
                      Loading recent activity...
                    </p>
                  )}

                  {!loading && activities.length === 0 && (
                    <div className="py-10 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2]">
                        <Activity size={22} />
                      </div>

                      <p className="mt-3 text-sm font-semibold">
                        No activity yet
                      </p>

                      <p className="mt-1 text-xs text-[#686D78] dark:text-[#B8BDCA]">
                        Events will appear here as your agents run.
                      </p>
                    </div>
                  )}

                  {activities.map((event, index) => {
                    const presentation =
                      getActivityPresentation(event)

                    const Icon = presentation.icon

                    return (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.15 + index * 0.04,
                        }}
                        className="flex items-center gap-3 border-b border-[#DDDAD1] py-4 last:border-b-0 dark:border-[#303442]"
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            color: presentation.color,
                            backgroundColor: `${presentation.color}15`,
                          }}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {event.message}
                          </p>

                          <p className="mt-1 truncate text-[11px] text-[#686D78] dark:text-[#B8BDCA]">
                            {event.type}
                          </p>

                          <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#B8BDCA] sm:hidden">
                            {formatTime(event.created_at)}
                          </p>
                        </div>

                        <div className="hidden text-right sm:block">
                          <p className="text-[10px] text-[#686D78] dark:text-[#B8BDCA]">
                            {formatTime(event.created_at)}
                          </p>

                          <span
                            className="mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold"
                            style={{
                              color: presentation.color,
                              backgroundColor: `${presentation.color}15`,
                            }}
                          >
                            {presentation.label}
                          </span>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </section>

              {/* Attention panel */}

              <section
                className={`rounded-[22px] border p-5 sm:p-6 ${
                  attentionCount > 0
                    ? 'border-[#E47745]/25 bg-[#E47745]/[0.06]'
                    : 'border-[#DDDAD1] bg-[#FCFBF8] dark:border-[#303442] dark:bg-[#1B1E28]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      attentionCount > 0
                        ? 'bg-[#E47745]/10 text-[#E47745]'
                        : 'bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]'
                    }`}
                  >
                    {attentionCount > 0 ? (
                      <ShieldAlert size={21} />
                    ) : (
                      <ShieldCheck size={21} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold tracking-tight">
                        {attentionCount > 0
                          ? 'Attention required'
                          : 'Workspace attention'}
                      </h3>

                      {dashboard && attentionCount > 0 && (
                        <span className="rounded-full bg-[#E47745]/10 px-2.5 py-1 text-[10px] font-semibold text-[#E47745]">
                          {attentionCount} indicators
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                      {!dashboard
                        ? 'Attention indicators will appear when dashboard data is available.'
                        : attentionCount > 0
                          ? 'Blocked payments or failed and incomplete recent runs were reported. Review the corresponding records.'
                          : 'No blocked payments or failed and incomplete recent runs are currently reported.'}
                    </p>

                    {attentionCount > 0 && (
                      <div className="mt-4 flex flex-wrap gap-4">
                        {(failedRuns > 0 || incompleteRuns > 0) && (
                          <Link
                            to="/evaluations"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E47745]"
                          >
                            Inspect evaluations
                            <ArrowRight size={14} />
                          </Link>
                        )}

                        {blockedPayments > 0 && (
                          <Link
                            to="/activity"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E47745]"
                          >
                            Review activity
                            <ArrowRight size={14} />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN */}

            <div className="space-y-6">
              {/* Agent directory */}

              <section className={`${panelClass} p-5 sm:p-6`}>
                <SectionHeading
                  eyebrow="Agent directory"
                  title="Your agents"
                  action={
                    <Link
                      to="/agents"
                      className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#6D56D2] dark:text-[#A18CFF]"
                    >
                      View all
                      <ArrowUpRight size={14} />
                    </Link>
                  }
                />

                <div className="mt-5 border-t border-[#DDDAD1] dark:border-[#303442]">
                  {loading && agents.length === 0 && (
                    <p className="py-8 text-center text-sm text-[#686D78]">
                      Loading agents...
                    </p>
                  )}

                  {!loading && agents.length === 0 && (
                    <div className="py-8 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2]">
                        <Bot size={22} />
                      </div>

                      <p className="mt-3 text-sm font-semibold">
                        No registered agents
                      </p>

                      <p className="mt-1 text-xs text-[#686D78] dark:text-[#B8BDCA]">
                        Register an agent to get started.
                      </p>
                    </div>
                  )}

                  {agents.slice(0, 5).map((agent, index) => {
                    const result = getAgentResult(agent)

                    return (
                      <motion.div
                        key={agent.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.15 + index * 0.05,
                        }}
                        className="flex items-center gap-3 border-b border-[#DDDAD1] py-4 last:border-b-0 dark:border-[#303442]"
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                          style={{
                            backgroundColor:
                              index % 2 === 0
                                ? '#6D56D2'
                                : '#E47745',
                          }}
                        >
                          {getInitials(agent.name)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {agent.name}
                          </p>

                          <p className="mt-1 truncate text-[11px] text-[#686D78] dark:text-[#B8BDCA]">
                            {getAgentDescription(agent)}
                          </p>

                          {agent.is_fixture && (
                            <span className="mt-1 inline-flex rounded-full bg-[#E47745]/10 px-2 py-0.5 text-[9px] font-semibold text-[#C85E30] dark:text-[#FFAA7F]">
                              Reference fixture
                            </span>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold"
                            style={{
                              color: result.color,
                              backgroundColor: `${result.color}15`,
                            }}
                          >
                            {result.label}
                          </span>

                          <p className="mt-1 text-[9px] text-[#686D78] dark:text-[#B8BDCA]">
                            Latest run
                          </p>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                <Link
                  to="/agents/new"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-[#BDB9AE] py-3 text-xs font-semibold text-[#454B58] transition-colors hover:border-[#6D56D2] hover:bg-[#6D56D2]/[0.05] hover:text-[#6D56D2] dark:border-[#55596A] dark:text-[#D0D3DC] dark:hover:text-[#B7A8FF]"
                >
                  <Plus size={15} />
                  Register agent
                </Link>
              </section>

              {/* Simulation shortcut */}

              <section className="relative overflow-hidden rounded-[22px] bg-[#6D56D2] p-6 text-white">
                <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -bottom-20 -right-10 h-40 w-40 rounded-full bg-[#E47745]/15 blur-[40px]" />

                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <Zap size={21} />
                  </div>

                  <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                    Simulation lab
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.045em]">
                    Test before you trust.
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-white/85">
                    Run controlled payment challenges and inspect
                    how your agents respond to policy boundaries.
                  </p>

                  <Link
                    to="/simulations"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-xs font-bold text-[#20232B] transition-all hover:-translate-y-0.5 hover:bg-white"
                  >
                    Open simulation lab
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </section>
            </div>
          </div>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <footer className="mt-10 flex flex-col justify-between gap-4 border-t border-[#DDDAD1] py-6 dark:border-[#303442] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-4">
              <AgentPitLogo compact />

              <span className="text-[11px] text-[#686D78] dark:text-[#B8BDCA]">
                Autonomous payment testing
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  loading
                    ? 'bg-[#686D78]'
                    : error
                      ? 'bg-[#E47745]'
                      : 'bg-[#6D56D2]'
                }`}
              />

              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#686D78] dark:text-[#B8BDCA]">
                {loading
                  ? 'Loading workspace'
                  : error
                    ? 'Workspace data unavailable or partial'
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