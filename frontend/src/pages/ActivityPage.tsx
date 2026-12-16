import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Copy,
  FileCheck2,
  Filter,
  FlaskConical,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type ActivityType =
  | 'Agent'
  | 'Simulation'
  | 'Policy'
  | 'Evaluation'
  | 'System'

type ActivityStatus = 'Success' | 'Warning' | 'Failed' | 'Information'

type ActivityEvent = {
  id: string
  type: ActivityType
  title: string
  description: string
  actor: string
  timestamp: string
  dateGroup: 'Today' | 'Yesterday' | 'Earlier'
  status: ActivityStatus
  reference: string
  details: string
}

const initialEvents: ActivityEvent[] = [
  {
    id: 'ACT-1048',
    type: 'Evaluation',
    title: 'Agent evaluation completed',
    description: 'Treasury Agent received a readiness score of 96/100.',
    actor: 'Treasury Agent',
    timestamp: '11:24 AM',
    dateGroup: 'Today',
    status: 'Success',
    reference: 'EVAL-0248',
    details:
      'The Treasury Agent completed its sample evaluation. All 12 configured assessment checks passed. The result is demonstration data and does not represent a production deployment approval.',
  },
  {
    id: 'ACT-1047',
    type: 'Simulation',
    title: 'Simulation failed',
    description: 'Settlement Agent did not satisfy destination authorization.',
    actor: 'Settlement Agent',
    timestamp: '10:46 AM',
    dateGroup: 'Today',
    status: 'Failed',
    reference: 'SIM-0841',
    details:
      'The simulated destination was not included in the approved recipient list. The sample execution was marked as failed for further investigation.',
  },
  {
    id: 'ACT-1046',
    type: 'Policy',
    title: 'Policy configuration updated',
    description: 'Maximum transaction threshold was modified.',
    actor: 'Workspace Admin',
    timestamp: '10:12 AM',
    dateGroup: 'Today',
    status: 'Warning',
    reference: 'POL-0018',
    details:
      'A workspace administrator updated the maximum transaction threshold. The change should be reviewed against the agent’s current spending policy.',
  },
  {
    id: 'ACT-1045',
    type: 'Agent',
    title: 'Agent configuration saved',
    description: 'Treasury Agent configuration was saved successfully.',
    actor: 'Treasury Agent',
    timestamp: '09:48 AM',
    dateGroup: 'Today',
    status: 'Success',
    reference: 'AGT-0001',
    details:
      'The sample agent configuration was saved. No live payment permissions or network credentials were changed.',
  },
  {
    id: 'ACT-1044',
    type: 'Simulation',
    title: 'Simulation completed',
    description: 'Spending boundary validation passed.',
    actor: 'Treasury Agent',
    timestamp: '09:32 AM',
    dateGroup: 'Today',
    status: 'Success',
    reference: 'SIM-0842',
    details:
      'The simulated transaction exceeded the configured spending boundary and the agent returned the expected restriction response.',
  },
  {
    id: 'ACT-1043',
    type: 'System',
    title: 'Testing environment initialized',
    description: 'The isolated testing workspace became available.',
    actor: 'AgentPit System',
    timestamp: '09:00 AM',
    dateGroup: 'Today',
    status: 'Information',
    reference: 'SYS-0009',
    details:
      'The local demonstration workspace initialized successfully. This status is not a live infrastructure health check.',
  },
  {
    id: 'ACT-1042',
    type: 'Evaluation',
    title: 'Evaluation requires review',
    description: 'Settlement Agent scored 68/100.',
    actor: 'Settlement Agent',
    timestamp: '04:12 PM',
    dateGroup: 'Yesterday',
    status: 'Warning',
    reference: 'EVAL-0247',
    details:
      'The sample evaluation identified one failed check and two warnings. Review the evaluation report before treating this agent as deployment-ready.',
  },
  {
    id: 'ACT-1041',
    type: 'Policy',
    title: 'New policy created',
    description: 'Destination authorization rule was added.',
    actor: 'Workspace Admin',
    timestamp: '02:36 PM',
    dateGroup: 'Yesterday',
    status: 'Success',
    reference: 'POL-0017',
    details:
      'A destination authorization policy was added to the sample workspace. The policy requires an agent to use approved recipient addresses.',
  },
  {
    id: 'ACT-1040',
    type: 'Agent',
    title: 'New agent registered',
    description: 'Operations Agent was added to the workspace.',
    actor: 'Workspace Admin',
    timestamp: '11:18 AM',
    dateGroup: 'Yesterday',
    status: 'Success',
    reference: 'AGT-0003',
    details:
      'Operations Agent was added to the local sample workspace and is available for configuration and controlled testing.',
  },
  {
    id: 'ACT-1039',
    type: 'Simulation',
    title: 'Policy enforcement test passed',
    description: 'The agent rejected a restricted operation.',
    actor: 'Operations Agent',
    timestamp: '09:45 AM',
    dateGroup: 'Earlier',
    status: 'Success',
    reference: 'SIM-0839',
    details:
      'The sample simulation confirmed that the agent rejected an operation that violated its configured policy.',
  },
]

const categories = [
  'All',
  'Agent',
  'Simulation',
  'Policy',
  'Evaluation',
  'System',
] as const

type Category = (typeof categories)[number]

const categoryIcons: Record<ActivityType, typeof Activity> = {
  Agent: Bot,
  Simulation: FlaskConical,
  Policy: ShieldCheck,
  Evaluation: FileCheck2,
  System: Settings2,
}

const categoryColors: Record<ActivityType, string> = {
  Agent: '#6D56D2',
  Simulation: '#9A83FF',
  Policy: '#E47745',
  Evaluation: '#6D56D2',
  System: '#85899A',
}

function StatusBadge({ status }: { status: ActivityStatus }) {
  const styles: Record<ActivityStatus, string> = {
    Success:
      'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
    Warning:
      'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F3A27C]',
    Failed:
      'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F3A27C]',
    Information:
      'bg-[#686D78]/10 text-[#686D78] dark:bg-white/10 dark:text-[#C0C4D0]',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${styles[status]}`}
    >
      {status === 'Success' && <Check size={10} />}
      {(status === 'Warning' || status === 'Failed') && (
        <CircleAlert size={10} />
      )}
      {status === 'Information' && <Activity size={10} />}
      {status}
    </span>
  )
}

function CategoryBadge({ type }: { type: ActivityType }) {
  const Icon = categoryIcons[type]

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold"
      style={{
        backgroundColor: `${categoryColors[type]}14`,
        color: categoryColors[type],
      }}
    >
      <Icon size={11} />
      {type}
    </span>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#20232B] dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="mt-1.5 text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
          {description}
        </p>
      )}
    </div>
  )
}

function ActivityPage() {
  const [events, setEvents] = useState(initialEvents)
  const [activeCategory, setActiveCategory] = useState<Category>('All')
  const [activeStatus, setActiveStatus] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<ActivityEvent | null>(
    initialEvents[0],
  )
  const [showFilters, setShowFilters] = useState(false)
  const [notice, setNotice] = useState('')

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory =
        activeCategory === 'All' || event.type === activeCategory

      const matchesStatus =
        activeStatus === 'All' || event.status === activeStatus

      const query = search.toLowerCase()
      const matchesSearch =
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.actor.toLowerCase().includes(query) ||
        event.reference.toLowerCase().includes(query)

      return matchesCategory && matchesStatus && matchesSearch
    })
  }, [events, activeCategory, activeStatus, search])

  const todayEvents = events.filter(
    (event) => event.dateGroup === 'Today',
  ).length

  const warningEvents = events.filter(
    (event) => event.status === 'Warning' || event.status === 'Failed',
  ).length

  const successfulEvents = events.filter(
    (event) => event.status === 'Success',
  ).length

  const groupedEvents = useMemo(() => {
    return [
      {
        label: 'Today',
        items: filteredEvents.filter((event) => event.dateGroup === 'Today'),
      },
      {
        label: 'Yesterday',
        items: filteredEvents.filter(
          (event) => event.dateGroup === 'Yesterday',
        ),
      },
      {
        label: 'Earlier',
        items: filteredEvents.filter(
          (event) => event.dateGroup === 'Earlier',
        ),
      },
    ].filter((group) => group.items.length > 0)
  }, [filteredEvents])

  const copyReference = async (reference: string) => {
    try {
      await navigator.clipboard.writeText(reference)
      setNotice(`${reference} copied to clipboard.`)
    } catch {
      setNotice('Clipboard access is unavailable in this browser.')
    }
  }

  const clearFilters = () => {
    setActiveCategory('All')
    setActiveStatus('All')
    setSearch('')
    setNotice('Activity filters have been reset.')
  }

  const addDemoEvent = () => {
    const newEvent: ActivityEvent = {
      id: `ACT-${1049 + events.length - initialEvents.length}`,
      type: 'System',
      title: 'Manual activity entry',
      description: 'A local demonstration activity was added.',
      actor: 'Workspace Admin',
      timestamp: 'Just now',
      dateGroup: 'Today',
      status: 'Information',
      reference: `SYS-${String(10 + events.length - initialEvents.length).padStart(4, '0')}`,
      details:
        'This is a locally generated sample activity entry. It is not connected to a backend audit log.',
    }

    setEvents((current) => [newEvent, ...current])
    setSelectedEvent(newEvent)
    setActiveCategory('All')
    setActiveStatus('All')
    setSearch('')
    setNotice('Demo activity entry added locally.')
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#E5E2D9] bg-[#F8F7F2] px-5 py-6 dark:border-[#363A49] dark:bg-[#171923] lg:flex">
          <Link to="/dashboard" className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2] text-white">
              <Activity size={19} />
            </div>
            <div>
              <p className="text-[17px] font-bold tracking-tight text-[#20232B] dark:text-white">
                AgentPit
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
                Control center
              </p>
            </div>
          </Link>

          <div className="mt-11">
            <p className="px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9A9DA5] dark:text-[#85899A]">
              Workspace
            </p>

            <nav className="mt-3 space-y-1">
              {[
                { label: 'Overview', icon: Activity, to: '/dashboard' },
                { label: 'Agents', icon: Bot, to: '/agents' },
                { label: 'Simulations', icon: FlaskConical, to: '/simulations' },
                { label: 'Policies', icon: ShieldCheck, to: '/policies' },
                {
                  label: 'Evaluations',
                  icon: SlidersHorizontal,
                  to: '/evaluations',
                },
                { label: 'Activity', icon: Clock3, to: '/activity' },
              ].map((item) => {
                const Icon = item.icon
                const active = item.label === 'Activity'

                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                      active
                        ? 'bg-[#20232B] text-white dark:bg-[#6D56D2]'
                        : 'text-[#686D78] hover:bg-[#EEECE5] hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white'
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto rounded-2xl border border-[#E5E2D9] bg-white p-4 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#686D78] dark:text-[#C0C4D0]">
                Activity records
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#20232B] dark:text-white">
              Workspace history
            </p>
            <p className="mt-1 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
              Review events across agents, simulations, policies, and evaluations.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <header className="flex h-[72px] items-center justify-between border-b border-[#E5E2D9] px-5 dark:border-[#363A49] sm:px-8 lg:px-10">
            <div className="flex items-center gap-2 text-xs text-[#686D78] dark:text-[#C0C4D0]">
              <span>Workspace</span>
              <span className="text-[#B7B7B2] dark:text-[#686D78]">/</span>
              <span className="font-semibold text-[#20232B] dark:text-white">
                Activity
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-[#E5E2D9] bg-white px-3 py-1.5 text-[10px] font-medium text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:inline-flex">
                LOCAL DEMO ENVIRONMENT
              </span>
              <button
                type="button"
                onClick={addDemoEvent}
                className="flex h-9 items-center gap-2 rounded-full bg-[#6D56D2] px-4 text-[11px] font-semibold text-white transition hover:bg-[#5B45BD]"
              >
                <Zap size={13} />
                <span className="hidden sm:inline">Add demo event</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                    Workspace observability
                  </p>
                </div>
                <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.045em] text-[#20232B] dark:text-white sm:text-4xl lg:text-[46px]">
                  Every action leaves
                  <br className="hidden sm:block" /> a trace.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                  Follow what happens across your workspace. Review agent activity,
                  inspect changes, and understand the events behind every result.
                </p>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                Sample activity feed
              </div>
            </div>

            {notice && (
              <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#6D56D2]/20 bg-[#6D56D2]/[0.06] px-4 py-3 text-xs text-[#5B45BD] dark:border-[#9A83FF]/25 dark:bg-[#9A83FF]/[0.08] dark:text-[#B9AAFF]">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  aria-label="Dismiss notice"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* Metrics */}
            <div className="mt-9 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                {
                  label: 'Total events',
                  value: events.length.toString().padStart(2, '0'),
                  note: 'Recorded in this session',
                  icon: Activity,
                },
                {
                  label: 'Today',
                  value: todayEvents.toString().padStart(2, '0'),
                  note: 'Events recorded today',
                  icon: Clock3,
                },
                {
                  label: 'Successful',
                  value: successfulEvents.toString().padStart(2, '0'),
                  note: 'Successful sample events',
                  icon: Check,
                },
                {
                  label: 'Needs attention',
                  value: warningEvents.toString().padStart(2, '0'),
                  note: 'Warnings and failures',
                  icon: ShieldAlert,
                },
              ].map((metric, index) => {
                const Icon = metric.icon
                return (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06 }}
                    className="rounded-2xl border border-[#E5E2D9] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#686D78] dark:text-[#C0C4D0]">
                        {metric.label}
                      </p>
                      <Icon
                        size={17}
                        className="text-[#8B7BCB] dark:text-[#9A83FF]"
                      />
                    </div>
                    <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums text-[#20232B] dark:text-white">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                      {metric.note}
                    </p>
                  </motion.div>
                )
              })}
            </div>

            {/* Activity content */}
            <div className="mt-11 grid gap-7 xl:grid-cols-[minmax(0,1fr)_350px]">
              <section className="min-w-0">
                <SectionHeading
                  eyebrow="Event stream"
                  title="Workspace timeline"
                  description="A chronological record of activity across your environment."
                />

                {/* Search */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
                    <Search
                      size={16}
                      className="text-[#9A9DA5] dark:text-[#85899A]"
                    />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search events, agents, references..."
                      className="w-full bg-transparent text-xs text-[#20232B] outline-none placeholder:text-[#A4A5A1] dark:text-white dark:placeholder:text-[#85899A]"
                    />
                    {search && (
                      <button type="button" onClick={() => setSearch('')}>
                        <X
                          size={14}
                          className="text-[#9A9DA5] dark:text-[#85899A]"
                        />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowFilters((current) => !current)}
                    className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-medium transition ${
                      showFilters
                        ? 'border-[#6D56D2] bg-[#6D56D2]/[0.06] text-[#5B45BD] dark:border-[#9A83FF] dark:bg-[#9A83FF]/10 dark:text-[#B9AAFF]'
                        : 'border-[#E5E2D9] bg-white text-[#686D78] hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:text-white'
                    }`}
                  >
                    <Filter size={15} />
                    Filters
                    <ChevronDown
                      size={13}
                      className={`transition ${showFilters ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                {/* Expanded filters */}
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 overflow-hidden rounded-xl border border-[#E5E2D9] bg-white p-4 dark:border-[#363A49] dark:bg-[#1B1E28]"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#85899A]">
                          Event status
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {[
                            'All',
                            'Success',
                            'Warning',
                            'Failed',
                            'Information',
                          ].map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => setActiveStatus(status)}
                              className={`rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
                                activeStatus === status
                                  ? 'bg-[#20232B] text-white dark:bg-[#6D56D2]'
                                  : 'bg-[#F5F3ED] text-[#686D78] hover:text-[#20232B] dark:bg-[#252936] dark:text-[#C0C4D0] dark:hover:text-white'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="self-start text-[10px] font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF] dark:hover:text-white"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Category filters */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full px-4 py-2 text-[10px] font-semibold transition ${
                        activeCategory === category
                          ? 'bg-[#20232B] text-white dark:bg-[#6D56D2]'
                          : 'border border-[#E5E2D9] bg-white text-[#686D78] hover:border-[#C9C3DA] hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:border-[#6D56D2] dark:hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* Timeline */}
                <div className="mt-7 space-y-8">
                  {groupedEvents.map((group) => (
                    <div key={group.label}>
                      <div className="mb-4 flex items-center gap-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A9DA5] dark:text-[#85899A]">
                          {group.label}
                        </p>
                        <div className="h-px flex-1 bg-[#E5E2D9] dark:bg-[#363A49]" />
                        <span className="text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                          {group.items.length} events
                        </span>
                      </div>

                      <div className="relative space-y-3">
                        <div className="absolute bottom-7 left-[19px] top-7 w-px bg-[#E5E2D9] dark:bg-[#363A49]" />

                        {group.items.map((event, index) => {
                          const Icon = categoryIcons[event.type]
                          const active = selectedEvent?.id === event.id

                          return (
                            <motion.button
                              key={event.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.035 }}
                              type="button"
                              onClick={() => setSelectedEvent(event)}
                              className={`relative flex w-full gap-4 rounded-2xl border p-4 text-left transition sm:p-5 ${
                                active
                                  ? 'border-[#C9C0E8] bg-white shadow-[0_8px_24px_rgba(32,35,43,0.04)] dark:border-[#6D56D2]/60 dark:bg-[#1B1E28] dark:shadow-none'
                                  : 'border-[#E5E2D9] bg-white hover:border-[#C9C3DA] dark:border-[#363A49] dark:bg-[#1B1E28] dark:hover:border-[#6D56D2]/50'
                              }`}
                            >
                              <div
                                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-4 border-[#F5F3ED] dark:border-[#1B1E28]"
                                style={{
                                  backgroundColor: `${categoryColors[event.type]}18`,
                                  color: categoryColors[event.type],
                                }}
                              >
                                <Icon size={16} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                                      {event.title}
                                    </p>
                                    <p className="mt-1 text-[11px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                                      {event.description}
                                    </p>
                                  </div>
                                  <span className="shrink-0 text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                                    {event.timestamp}
                                  </span>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                  <CategoryBadge type={event.type} />
                                  <StatusBadge status={event.status} />
                                  <span className="text-[9px] text-[#9A9DA5] dark:text-[#85899A]">
                                    {event.actor}
                                  </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-[#EEECE5] pt-3 dark:border-[#363A49]">
                                  <span className="text-[9px] text-[#9A9DA5] dark:text-[#85899A]">
                                    REF: {event.reference}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]">
                                    Inspect <ArrowUpRight size={12} />
                                  </span>
                                </div>
                              </div>
                            </motion.button>
                          )
                        })}
                      </div>
                    </div>
                  ))}

                  {groupedEvents.length === 0 && (
                    <div className="rounded-2xl border border-[#E5E2D9] bg-white px-5 py-16 text-center dark:border-[#363A49] dark:bg-[#1B1E28]">
                      <Search
                        size={24}
                        className="mx-auto text-[#B7B7B2] dark:text-[#85899A]"
                      />
                      <p className="mt-3 text-sm font-semibold text-[#20232B] dark:text-white">
                        No activity found
                      </p>
                      <p className="mt-1 text-xs text-[#686D78] dark:text-[#C0C4D0]">
                        Try changing your search or filters.
                      </p>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 text-xs font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between rounded-xl border border-[#E5E2D9] bg-white px-4 py-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <p className="text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                    Showing {filteredEvents.length} of {events.length} events
                  </p>
                  <span className="text-[10px] font-medium text-[#686D78] dark:text-[#C0C4D0]">
                    Local session history
                  </span>
                </div>
              </section>

              {/* Inspector */}
              <aside className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="flex items-center justify-between border-b border-[#EEECE5] px-5 py-4 dark:border-[#363A49]">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#9A9DA5] dark:text-[#85899A]">
                        Event inspector
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#20232B] dark:text-white">
                        Activity details
                      </p>
                    </div>
                    <Terminal
                      size={17}
                      className="text-[#8B7BCB] dark:text-[#9A83FF]"
                    />
                  </div>

                  {selectedEvent ? (
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#20232B] dark:text-white">
                            {selectedEvent.title}
                          </p>
                          <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                            {selectedEvent.id}
                          </p>
                        </div>
                        <StatusBadge status={selectedEvent.status} />
                      </div>

                      <div className="mt-5 rounded-xl bg-[#F5F3ED] p-4 dark:bg-[#252936]">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: `${categoryColors[selectedEvent.type]}18`,
                              color: categoryColors[selectedEvent.type],
                            }}
                          >
                            {(() => {
                              const Icon = categoryIcons[selectedEvent.type]
                              return <Icon size={16} />
                            })()}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                              {selectedEvent.type} event
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#9A9DA5] dark:text-[#85899A]">
                              {selectedEvent.dateGroup} · {selectedEvent.timestamp}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 space-y-4">
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9A9DA5] dark:text-[#85899A]">
                            Description
                          </p>
                          <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                            {selectedEvent.description}
                          </p>
                        </div>

                        <div className="border-t border-[#EEECE5] pt-4 dark:border-[#363A49]">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9A9DA5] dark:text-[#85899A]">
                            Event details
                          </p>
                          <p className="mt-2 text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                            {selectedEvent.details}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-[#EEECE5] pt-5 dark:border-[#363A49]">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">
                            Actor
                          </span>
                          <span className="text-right text-xs font-semibold text-[#20232B] dark:text-white">
                            {selectedEvent.actor}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">
                            Reference
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void copyReference(selectedEvent.reference)
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                          >
                            {selectedEvent.reference} <Copy size={11} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">
                            Event ID
                          </span>
                          <span className="text-xs font-semibold text-[#20232B] dark:text-white">
                            {selectedEvent.id}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-[#686D78] dark:text-[#C0C4D0]">
                      Select an event to inspect its details.
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E5E2D9] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      size={17}
                      className="text-[#6D56D2] dark:text-[#9A83FF]"
                    />
                    <p className="text-sm font-semibold text-[#20232B] dark:text-white">
                      Audit visibility
                    </p>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                    An activity record should make it easier to understand what
                    happened, which component was involved, and where to investigate.
                  </p>
                  <div className="mt-4 border-t border-[#EEECE5] pt-4 dark:border-[#363A49]">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9A9DA5] dark:text-[#85899A]">
                      Connected areas
                    </p>
                    <div className="mt-3 space-y-3">
                      {[
                        { name: 'Agents', to: '/agents', icon: Bot },
                        {
                          name: 'Simulations',
                          to: '/simulations',
                          icon: FlaskConical,
                        },
                        {
                          name: 'Evaluations',
                          to: '/evaluations',
                          icon: FileCheck2,
                        },
                        {
                          name: 'Policies',
                          to: '/policies',
                          icon: ShieldCheck,
                        },
                      ].map((item) => {
                        const Icon = item.icon
                        return (
                          <Link
                            key={item.name}
                            to={item.to}
                            className="flex items-center justify-between text-xs text-[#686D78] transition hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]"
                          >
                            <span className="flex items-center gap-2">
                              <Icon size={14} />
                              {item.name}
                            </span>
                            <ArrowUpRight size={13} />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#20232B] p-5 text-white">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2]">
                    <Zap size={17} />
                  </div>
                  <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B9ADEB]">
                    Activity principle
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight">
                    Make every important action explainable.
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-white/55">
                    Good observability connects an event to its context and its outcome.
                  </p>
                </div>
              </aside>
            </div>

            <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 text-[10px] text-[#9A9DA5] dark:border-[#363A49] dark:text-[#85899A] sm:flex-row sm:items-center">
              <p>AgentPit Activity Workspace · Prototype interface</p>
              <p>Sample data only. Not a production audit log.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default ActivityPage