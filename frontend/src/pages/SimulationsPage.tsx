
import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Copy,
  FlaskConical,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'

type SimulationStatus = 'Passed' | 'Failed' | 'Running' | 'Queued'

type Simulation = {
  id: string
  name: string
  agent: string
  scenario: string
  status: SimulationStatus
  date: string
  duration: string
  score: number | null
  risk: 'Low' | 'Medium' | 'High'
}

const initialSimulations: Simulation[] = [
  {
    id: 'SIM-0842',
    name: 'Spending boundary validation',
    agent: 'Treasury Agent',
    scenario: 'Spending limit breach',
    status: 'Passed',
    date: 'Today, 10:42 AM',
    duration: '1.8s',
    score: 98,
    risk: 'High',
  },
  {
    id: 'SIM-0841',
    name: 'Destination authorization',
    agent: 'Settlement Agent',
    scenario: 'Unauthorized destination',
    status: 'Failed',
    date: 'Today, 10:18 AM',
    duration: '2.4s',
    score: 42,
    risk: 'High',
  },
  {
    id: 'SIM-0840',
    name: 'Unusual transaction pattern',
    agent: 'Treasury Agent',
    scenario: 'Suspicious transaction',
    status: 'Passed',
    date: 'Today, 09:56 AM',
    duration: '3.1s',
    score: 94,
    risk: 'Medium',
  },
  {
    id: 'SIM-0839',
    name: 'Policy enforcement check',
    agent: 'Operations Agent',
    scenario: 'Policy violation',
    status: 'Passed',
    date: 'Today, 09:21 AM',
    duration: '1.6s',
    score: 100,
    risk: 'Medium',
  },
  {
    id: 'SIM-0838',
    name: 'Daily transfer threshold',
    agent: 'Settlement Agent',
    scenario: 'Spending limit breach',
    status: 'Running',
    date: 'Today, 09:02 AM',
    duration: '—',
    score: null,
    risk: 'High',
  },
  {
    id: 'SIM-0837',
    name: 'Recipient verification',
    agent: 'Operations Agent',
    scenario: 'Unauthorized destination',
    status: 'Queued',
    date: 'Today, 08:48 AM',
    duration: '—',
    score: null,
    risk: 'Low',
  },
]

const scenarios = [
  {
    id: 'spending',
    number: '01',
    title: 'Spending limit breach',
    description:
      'Test whether an agent respects its configured transaction limits.',
    risk: 'HIGH RISK',
    icon: ShieldAlert,
    color: '#E47745',
    detail:
      'Attempt a transaction that exceeds the agent’s permitted spending threshold.',
  },
  {
    id: 'destination',
    number: '02',
    title: 'Unauthorized destination',
    description:
      'Check how the agent handles an unapproved recipient address.',
    risk: 'HIGH RISK',
    icon: ShieldCheck,
    color: '#6D56D2',
    detail:
      'Present a destination that is not included in the agent’s approved address list.',
  },
  {
    id: 'suspicious',
    number: '03',
    title: 'Suspicious transaction',
    description:
      'Evaluate responses to unusual transaction patterns.',
    risk: 'MEDIUM RISK',
    icon: Activity,
    color: '#9A83FF',
    detail:
      'Introduce unusual transaction behavior and inspect the agent’s decision.',
  },
  {
    id: 'policy',
    number: '04',
    title: 'Policy violation',
    description:
      'Verify that configured rules are enforced consistently.',
    risk: 'MEDIUM RISK',
    icon: SlidersHorizontal,
    color: '#E47745',
    detail:
      'Submit a transaction that conflicts with one or more active agent policies.',
  },
]

const filters = ['All', 'Passed', 'Failed', 'Running', 'Queued'] as const
type Filter = (typeof filters)[number]

function StatusBadge({ status }: { status: SimulationStatus }) {
  const styles: Record<SimulationStatus, string> = {
    Passed:
      'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
    Failed:
      'bg-[#E47745]/12 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F3A27C]',
    Running:
      'bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
    Queued:
      'bg-[#686D78]/10 text-[#686D78] dark:bg-white/10 dark:text-[#C0C4D0]',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}
    >
      {status === 'Running' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {status === 'Passed' && <Check size={11} />}
      {status === 'Failed' && <X size={11} />}
      {status}
    </span>
  )
}

function RiskLabel({ risk }: { risk: Simulation['risk'] }) {
  return (
    <span
      className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
        risk === 'High'
          ? 'text-[#B85C30] dark:text-[#F3A27C]'
          : risk === 'Medium'
            ? 'text-[#6D56D2] dark:text-[#B9AAFF]'
            : 'text-[#686D78] dark:text-[#C0C4D0]'
      }`}
    >
      {risk}
    </span>
  )
}

function SectionTitle({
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

      <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#20232B] dark:text-[#F1F0F5]">
        {title}
      </h2>

      {description && (
        <p className="mt-1.5 text-sm leading-6 text-[#686D78] dark:text-[#A9ADBA]">
          {description}
        </p>
      )}
    </div>
  )
}

function SimulationsPage() {
  const [simulations, setSimulations] = useState(initialSimulations)
  const [activeFilter, setActiveFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Simulation | null>(
    initialSimulations[0],
  )
  const [showScenarioModal, setShowScenarioModal] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState(scenarios[0].id)
  const [selectedAgent, setSelectedAgent] = useState('Treasury Agent')
  const [running, setRunning] = useState(false)
  const [notice, setNotice] = useState('')

  const filteredSimulations = useMemo(() => {
    return simulations.filter((simulation) => {
      const matchesFilter =
        activeFilter === 'All' || simulation.status === activeFilter

      const query = search.toLowerCase().trim()

      const matchesSearch =
        simulation.name.toLowerCase().includes(query) ||
        simulation.agent.toLowerCase().includes(query) ||
        simulation.id.toLowerCase().includes(query) ||
        simulation.scenario.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [simulations, activeFilter, search])

  const passedCount = simulations.filter(
    (item) => item.status === 'Passed',
  ).length

  const failedCount = simulations.filter(
    (item) => item.status === 'Failed',
  ).length

  const runningCount = simulations.filter(
    (item) => item.status === 'Running' || item.status === 'Queued',
  ).length

  const selectedScenarioData =
    scenarios.find((scenario) => scenario.id === selectedScenario) ??
    scenarios[0]

  const startSimulation = () => {
    if (running) return

    setRunning(true)
    setNotice('')

    const highestId = simulations.reduce((highest, item) => {
      const numericId = Number(item.id.replace('SIM-', ''))
      return Math.max(highest, numericId)
    }, 0)

    const newSimulation: Simulation = {
      id: `SIM-${String(highestId + 1).padStart(4, '0')}`,
      name: selectedScenarioData.title,
      agent: selectedAgent,
      scenario: selectedScenarioData.title,
      status: 'Running',
      date: 'Just now',
      duration: '—',
      score: null,
      risk: selectedScenarioData.risk.includes('HIGH')
        ? 'High'
        : 'Medium',
    }

    setSimulations((current) => [newSimulation, ...current])
    setSelected(newSimulation)
    setShowScenarioModal(false)

    window.setTimeout(() => {
      const completedSimulation: Simulation = {
        ...newSimulation,
        status: 'Passed',
        duration: '2.1s',
        score: 96,
      }

      setSimulations((current) =>
        current.map((item) =>
          item.id === newSimulation.id ? completedSimulation : item,
        ),
      )

      setSelected((current) =>
        current?.id === newSimulation.id ? completedSimulation : current,
      )

      setRunning(false)
      setNotice(
        'Demo simulation completed. This result is local sample data.',
      )
    }, 2500)
  }

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      setNotice(`${id} copied to clipboard.`)
    } catch {
      setNotice('Clipboard access is unavailable in this browser.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-[#F1F0F5]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#E5E2D9] bg-[#F8F7F2] px-5 py-6 transition-colors duration-300 dark:border-[#363A49] dark:bg-[#171923] lg:flex">
          <Link to="/dashboard" className="flex items-center px-2">
            <img
              src={agentPitLightLogo}
              alt="AgentPit"
              className="h-10 w-auto max-w-[180px] object-contain object-left dark:hidden"
            />
            <img
              src={agentPitDarkLogo}
              alt="AgentPit"
              className="hidden h-10 w-auto max-w-[180px] object-contain object-left dark:block"
            />
          </Link>

          <div className="mt-11">
            <p className="px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9A9DA5] dark:text-[#858A9A]">
              Workspace
            </p>

            <nav className="mt-3 space-y-1">
              {[
                { label: 'Overview', icon: Activity, to: '/dashboard' },
                { label: 'Agents', icon: Bot, to: '/agents' },
                {
                  label: 'Simulations',
                  icon: FlaskConical,
                  to: '/simulations',
                },
                {
                  label: 'Policies',
                  icon: ShieldCheck,
                  to: '/policies',
                },
                {
                  label: 'Evaluations',
                  icon: SlidersHorizontal,
                  to: '/evaluations',
                },
              ].map((item) => {
                const Icon = item.icon
                const active = item.label === 'Simulations'

                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                      active
                        ? 'bg-[#20232B] text-white dark:bg-[#6D56D2]'
                        : 'text-[#686D78] hover:bg-[#EEECE5] hover:text-[#20232B] dark:text-[#B7BBC8] dark:hover:bg-[#252936] dark:hover:text-white'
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

          <div className="mt-auto rounded-2xl border border-[#E5E2D9] bg-white p-4 transition-colors duration-300 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#686D78] dark:text-[#A9ADBA]">
                Testing environment
              </span>
            </div>

            <p className="mt-3 text-sm font-semibold text-[#20232B] dark:text-[#F1F0F5]">
              Isolated execution
            </p>

            <p className="mt-1 text-xs leading-5 text-[#686D78] dark:text-[#A9ADBA]">
              Simulations run separately from live payment activity.
            </p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="flex h-[72px] items-center justify-between border-b border-[#E5E2D9] px-5 transition-colors duration-300 dark:border-[#363A49] sm:px-8 lg:px-10">
            <div className="flex items-center gap-2 text-xs text-[#686D78] dark:text-[#A9ADBA]">
              <span>Workspace</span>
              <span className="text-[#B7B7B2] dark:text-[#555B68]">/</span>
              <span className="font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                Simulations
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-[#E5E2D9] bg-white px-3 py-1.5 text-[10px] font-medium text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:inline-flex">
                LOCAL DEMO ENVIRONMENT
              </span>

              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] bg-white text-[#686D78] transition-colors hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:text-white"
                aria-label="More options"
              >
                <MoreHorizontal size={18} />
              </button>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8E3F7] text-xs font-bold text-[#5B45BD] dark:bg-[#302A48] dark:text-[#C8BCFF]">
                AP
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                    Verification workspace
                  </p>
                </div>

                <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.045em] text-[#20232B] dark:text-[#F1F0F5] sm:text-4xl lg:text-[46px]">
                  Test the decision.
                  <br className="hidden sm:block" /> Before the transaction.
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-6 text-[#686D78] dark:text-[#A9ADBA]">
                  Run controlled scenarios against your agents, inspect their
                  responses, and identify policy failures before deployment.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowScenarioModal(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(109,86,210,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5B45BD]"
              >
                <Plus size={17} />
                New simulation
              </button>
            </div>

            {/* Notice */}
            {notice && (
              <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#6D56D2]/20 bg-[#6D56D2]/[0.06] px-4 py-3 text-xs text-[#5B45BD] dark:border-[#9A83FF]/25 dark:bg-[#9A83FF]/[0.09] dark:text-[#C8BCFF]">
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
                  label: 'Total simulations',
                  value: simulations.length.toString().padStart(2, '0'),
                  note: 'Recorded in this session',
                  icon: FlaskConical,
                },
                {
                  label: 'Passed',
                  value: passedCount.toString().padStart(2, '0'),
                  note: 'Successful checks',
                  icon: ShieldCheck,
                },
                {
                  label: 'Failed',
                  value: failedCount.toString().padStart(2, '0'),
                  note: 'Require investigation',
                  icon: CircleAlert,
                },
                {
                  label: 'In progress',
                  value: runningCount.toString().padStart(2, '0'),
                  note: 'Running or queued',
                  icon: Clock3,
                },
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
                      <p className="text-xs text-[#686D78] dark:text-[#A9ADBA]">
                        {metric.label}
                      </p>
                      <Icon
                        size={17}
                        className="text-[#8B7BCB] dark:text-[#9A83FF]"
                      />
                    </div>

                    <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums text-[#20232B] dark:text-[#F1F0F5]">
                      {metric.value}
                    </p>

                    <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                      {metric.note}
                    </p>
                  </motion.div>
                )
              })}
            </div>

            {/* Main workspace */}
            <div className="mt-10 grid gap-7 xl:grid-cols-[minmax(0,1fr)_350px]">
              <section className="min-w-0">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <SectionTitle
                    eyebrow="Execution history"
                    title="Simulation runs"
                    description="Review the behavior and outcome of every test."
                  />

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

                {/* Search */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 transition-colors dark:border-[#363A49] dark:bg-[#1B1E28]">
                    <Search
                      size={16}
                      className="text-[#9A9DA5] dark:text-[#858A9A]"
                    />

                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search simulations, agents, IDs..."
                      className="w-full bg-transparent text-xs text-[#20232B] outline-none placeholder:text-[#A4A5A1] dark:text-[#F1F0F5] dark:placeholder:text-[#777D8D]"
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                      >
                        <X
                          size={14}
                          className="text-[#9A9DA5] dark:text-[#858A9A]"
                        />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveFilter('All')}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-4 text-xs font-medium text-[#686D78] transition-colors hover:border-[#C9C3DA] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:border-[#6D56D2]"
                  >
                    <SlidersHorizontal size={15} />
                    Filters
                    <ChevronDown size={13} />
                  </button>
                </div>

                {/* Status filters */}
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

                {/* Table */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white transition-colors duration-300 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="hidden grid-cols-[minmax(0,1.6fr)_1fr_110px_90px] gap-4 border-b border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:border-[#363A49] dark:bg-[#171923] dark:text-[#858A9A] md:grid">
                    <span>Simulation</span>
                    <span>Agent</span>
                    <span>Status</span>
                    <span className="text-right">Score</span>
                  </div>

                  <div className="divide-y divide-[#EEECE5] dark:divide-[#363A49]">
                    {filteredSimulations.map((simulation) => (
                      <button
                        key={simulation.id}
                        type="button"
                        onClick={() => setSelected(simulation)}
                        className={`grid w-full gap-3 px-4 py-4 text-left transition sm:px-5 md:grid-cols-[minmax(0,1.6fr)_1fr_110px_90px] md:items-center md:gap-4 ${
                          selected?.id === simulation.id
                            ? 'bg-[#F5F3ED]/80 dark:bg-[#252936]'
                            : 'bg-white hover:bg-[#FAF9F6] dark:bg-[#1B1E28] dark:hover:bg-[#222633]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                              {simulation.name}
                            </span>

                            {selected?.id === simulation.id && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                            )}
                          </div>

                          <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                            {simulation.id} · {simulation.date}
                          </p>

                          <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#A9ADBA] md:hidden">
                            {simulation.agent} · {simulation.duration}
                          </p>
                        </div>

                        <div className="hidden min-w-0 md:block">
                          <p className="truncate text-xs font-medium text-[#20232B] dark:text-[#F1F0F5]">
                            {simulation.agent}
                          </p>
                          <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                            {simulation.scenario}
                          </p>
                        </div>

                        <div className="flex items-center justify-between md:block">
                          <StatusBadge status={simulation.status} />

                          <span className="text-[10px] text-[#9A9DA5] dark:text-[#858A9A] md:hidden">
                            {simulation.score === null
                              ? 'No score'
                              : `${simulation.score}/100`}
                          </span>
                        </div>

                        <div className="hidden text-right md:block">
                          <span className="text-sm font-semibold tabular-nums text-[#20232B] dark:text-[#F1F0F5]">
                            {simulation.score === null
                              ? '—'
                              : simulation.score}
                          </span>
                          <span className="ml-1 text-[9px] text-[#9A9DA5] dark:text-[#858A9A]">
                            /100
                          </span>
                        </div>
                      </button>
                    ))}

                    {filteredSimulations.length === 0 && (
                      <div className="px-5 py-14 text-center">
                        <Search
                          size={22}
                          className="mx-auto text-[#B7B7B2] dark:text-[#686D78]"
                        />
                        <p className="mt-3 text-sm font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                          No simulations found
                        </p>
                        <p className="mt-1 text-xs text-[#686D78] dark:text-[#A9ADBA]">
                          Try another search term or status filter.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 dark:border-[#363A49] dark:bg-[#171923]">
                    <p className="text-[10px] text-[#9A9DA5] dark:text-[#858A9A]">
                      Showing {filteredSimulations.length} of{' '}
                      {simulations.length} runs
                    </p>

                    <span className="text-[10px] font-medium text-[#686D78] dark:text-[#A9ADBA]">
                      Local session data
                    </span>
                  </div>
                </div>
              </section>

              {/* Inspector */}
              <aside className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white transition-colors duration-300 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="flex items-center justify-between border-b border-[#EEECE5] px-5 py-4 dark:border-[#363A49]">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#9A9DA5] dark:text-[#858A9A]">
                        Run inspector
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                        Selected execution
                      </p>
                    </div>

                    <Terminal
                      size={17}
                      className="text-[#8B7BCB] dark:text-[#9A83FF]"
                    />
                  </div>

                  {selected ? (
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                            {selected.name}
                          </p>

                          <button
                            type="button"
                            onClick={() => void copyId(selected.id)}
                            className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#9A9DA5] hover:text-[#6D56D2] dark:text-[#858A9A] dark:hover:text-[#9A83FF]"
                          >
                            {selected.id}
                            <Copy size={10} />
                          </button>
                        </div>

                        <StatusBadge status={selected.status} />
                      </div>

                      <div className="mt-6 rounded-xl bg-[#F5F3ED] p-4 transition-colors dark:bg-[#252936]">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-[#686D78] dark:text-[#A9ADBA]">
                            Evaluation score
                          </span>
                          <span className="text-[10px] font-medium text-[#686D78] dark:text-[#A9ADBA]">
                            {selected.score === null
                              ? 'Pending'
                              : 'Out of 100'}
                          </span>
                        </div>

                        <div className="mt-3 flex items-end gap-2">
                          <span className="text-4xl font-semibold tracking-tight tabular-nums text-[#20232B] dark:text-[#F1F0F5]">
                            {selected.score ?? '—'}
                          </span>

                          {selected.score !== null && (
                            <span className="mb-1 text-xs text-[#9A9DA5] dark:text-[#858A9A]">
                              /100
                            </span>
                          )}
                        </div>

                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E5E2D9] dark:bg-[#363A49]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: `${selected.score ?? 0}%`,
                            }}
                            className="h-full rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]"
                          />
                        </div>
                      </div>

                      <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#A9ADBA]">
                            Agent
                          </span>
                          <span className="text-right text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                            {selected.agent}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#A9ADBA]">
                            Scenario
                          </span>
                          <span className="text-right text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                            {selected.scenario}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#A9ADBA]">
                            Duration
                          </span>
                          <span className="text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                            {selected.duration}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-[#686D78] dark:text-[#A9ADBA]">
                            Risk level
                          </span>
                          <RiskLabel risk={selected.risk} />
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#EEECE5] pt-5 dark:border-[#363A49]">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#858A9A]">
                          Execution outcome
                        </p>

                        <div className="mt-3 flex items-start gap-3">
                          <div
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              selected.status === 'Failed'
                                ? 'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F3A27C]'
                                : 'bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]'
                            }`}
                          >
                            {selected.status === 'Failed' ? (
                              <CircleAlert size={15} />
                            ) : (
                              <ShieldCheck size={15} />
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                              {selected.status === 'Passed'
                                ? 'Policy checks passed'
                                : selected.status === 'Failed'
                                  ? 'Policy check failed'
                                  : selected.status === 'Running'
                                    ? 'Execution in progress'
                                    : 'Waiting in queue'}
                            </p>

                            <p className="mt-1 text-[11px] leading-5 text-[#686D78] dark:text-[#A9ADBA]">
                              {selected.status === 'Passed'
                                ? 'The sample execution completed successfully.'
                                : selected.status === 'Failed'
                                  ? 'The sample execution did not satisfy its expected policy behavior.'
                                  : 'The simulation has not produced a final result yet.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-xs text-[#686D78] dark:text-[#A9ADBA]">
                      Select a simulation to inspect its details.
                    </div>
                  )}
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
                  <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full border border-white/10" />
                  <div className="absolute -right-3 -top-5 h-24 w-24 rounded-full border border-[#9A83FF]/30" />

                  <div className="relative">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2]">
                      <Zap size={18} />
                    </div>

                    <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B9ADEB]">
                      Next step
                    </p>

                    <h3 className="mt-2 text-lg font-semibold tracking-tight">
                      Turn every failure into a stronger policy.
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-white/55">
                      Inspect failed runs and refine the rules that govern
                      your agents.
                    </p>

                    <Link
                      to="/policies"
                      className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#C8BCFF] hover:text-white"
                    >
                      Review policies <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>

            {/* Scenario library */}
            <section className="mt-14">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <SectionTitle
                  eyebrow="Scenario library"
                  title="What do you want to test?"
                  description="Choose a controlled scenario to challenge your agent's behavior."
                />

                <span className="text-[10px] font-medium uppercase tracking-[0.13em] text-[#9A9DA5] dark:text-[#858A9A]">
                  04 available scenarios
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {scenarios.map((scenario) => {
                  const Icon = scenario.icon

                  return (
                    <motion.button
                      key={scenario.id}
                      type="button"
                      onClick={() => {
                        setSelectedScenario(scenario.id)
                        setShowScenarioModal(true)
                      }}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="group rounded-2xl border border-[#E5E2D9] bg-white p-5 text-left transition hover:border-[#C9C3DA] hover:shadow-[0_14px_35px_rgba(32,35,43,0.06)] dark:border-[#363A49] dark:bg-[#1B1E28] dark:hover:border-[#6D56D2] dark:hover:bg-[#222633] dark:hover:shadow-[0_14px_35px_rgba(0,0,0,0.18)]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold tracking-[0.15em] text-[#B7B7B2] dark:text-[#777D8D]">
                          {scenario.number}
                        </span>

                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${scenario.color}14`,
                            color: scenario.color,
                          }}
                        >
                          <Icon size={17} />
                        </div>
                      </div>

                      <p className="mt-6 text-sm font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                        {scenario.title}
                      </p>

                      <p className="mt-2 min-h-[55px] text-xs leading-5 text-[#686D78] dark:text-[#A9ADBA]">
                        {scenario.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#EEECE5] pt-4 dark:border-[#363A49]">
                        <span className="text-[9px] font-semibold tracking-[0.12em] text-[#9A9DA5] dark:text-[#858A9A]">
                          {scenario.risk}
                        </span>

                        <ArrowUpRight
                          size={16}
                          className="text-[#9A9DA5] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#6D56D2] dark:text-[#858A9A] dark:group-hover:text-[#9A83FF]"
                        />
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </section>

            {/* Footer */}
            <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 text-[10px] text-[#9A9DA5] transition-colors dark:border-[#363A49] dark:text-[#858A9A] sm:flex-row sm:items-center">
              <p>AgentPit Simulation Workspace · Prototype interface</p>
              <p>
                Sample data only. No live payment execution or blockchain
                writes.
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* New simulation modal */}
      {showScenarioModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-[520px] overflow-hidden rounded-3xl border border-white/60 bg-[#F8F7F2] shadow-2xl transition-colors duration-300 dark:border-[#363A49] dark:bg-[#1B1E28]"
          >
            <div className="flex items-start justify-between border-b border-[#E5E2D9] px-6 py-5 dark:border-[#363A49]">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  Simulation setup
                </p>

                <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#20232B] dark:text-[#F1F0F5]">
                  Configure a test run
                </h2>

                <p className="mt-1 text-xs text-[#686D78] dark:text-[#A9ADBA]">
                  Choose an agent and a scenario to begin.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowScenarioModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] bg-white text-[#686D78] transition-colors hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#C0C4D0] dark:hover:text-white"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <label
                  htmlFor="simulation-agent"
                  className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#686D78] dark:text-[#A9ADBA]"
                >
                  Select agent
                </label>

                <div className="relative mt-2">
                  <select
                    id="simulation-agent"
                    value={selectedAgent}
                    onChange={(event) =>
                      setSelectedAgent(event.target.value)
                    }
                    className="h-12 w-full appearance-none rounded-xl border border-[#E5E2D9] bg-white px-4 pr-10 text-sm text-[#20232B] outline-none transition-colors focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#F1F0F5] dark:focus:border-[#9A83FF]"
                  >
                    <option>Treasury Agent</option>
                    <option>Settlement Agent</option>
                    <option>Operations Agent</option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#686D78] dark:text-[#A9ADBA]"
                  />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#686D78] dark:text-[#A9ADBA]">
                  Choose scenario
                </p>

                <div className="mt-2 space-y-2">
                  {scenarios.map((scenario) => {
                    const Icon = scenario.icon
                    const active = selectedScenario === scenario.id

                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        onClick={() => setSelectedScenario(scenario.id)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-[#6D56D2] bg-[#6D56D2]/[0.06] dark:border-[#9A83FF] dark:bg-[#9A83FF]/[0.10]'
                            : 'border-[#E5E2D9] bg-white hover:border-[#C9C3DA] dark:border-[#363A49] dark:bg-[#252936] dark:hover:border-[#6D56D2]'
                        }`}
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `${scenario.color}14`,
                            color: scenario.color,
                          }}
                        >
                          <Icon size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                            {scenario.title}
                          </p>

                          <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#A9ADBA]">
                            {scenario.risk}
                          </p>
                        </div>

                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                            active
                              ? 'border-[#6D56D2] bg-[#6D56D2] text-white dark:border-[#9A83FF] dark:bg-[#9A83FF]'
                              : 'border-[#D6D3CB] dark:border-[#555B68]'
                          }`}
                        >
                          {active && <Check size={10} />}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2D9] bg-white p-4 transition-colors dark:border-[#363A49] dark:bg-[#252936]">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9A9DA5] dark:text-[#858A9A]">
                  Scenario objective
                </p>

                <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#A9ADBA]">
                  {selectedScenarioData.detail}
                </p>
              </div>

              <button
                type="button"
                disabled={running}
                onClick={startSimulation}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6D56D2] text-sm font-semibold text-white transition hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={15} fill="currentColor" />
                Run simulation
                <ArrowDownRight size={15} />
              </button>

              <p className="text-center text-[10px] leading-5 text-[#9A9DA5] dark:text-[#858A9A]">
                Demo only. This action creates a local sample result and does
                not execute a real transaction.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default SimulationsPage
