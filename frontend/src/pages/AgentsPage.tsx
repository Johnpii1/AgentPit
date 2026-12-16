import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowDownUp,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleDot,
  FlaskConical,
  Menu,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type AgentStatus = 'Configured' | 'Needs review' | 'Draft'

type Agent = {
  id: string
  name: string
  description: string
  initials: string
  category: string
  status: AgentStatus
  tests: number
  policies: number
  lastTest: string
  color: string
  spendingLimit: string
  permissions: string[]
}

const initialAgents: Agent[] = [
  {
    id: 'AG-001',
    name: 'Payment Agent Alpha',
    description: 'Autonomous payment processing and transaction execution.',
    initials: 'PA',
    category: 'Payment automation',
    status: 'Configured',
    tests: 32,
    policies: 5,
    lastTest: 'Today, 10:42 AM',
    color: '#6D56D2',
    spendingLimit: '$5,000',
    permissions: ['Send payments', 'Read balances', 'Verify recipients'],
  },
  {
    id: 'AG-002',
    name: 'Treasury Assistant',
    description: 'Treasury operations, balance monitoring and fund management.',
    initials: 'TA',
    category: 'Treasury management',
    status: 'Configured',
    tests: 48,
    policies: 7,
    lastTest: 'Today, 09:18 AM',
    color: '#E47745',
    spendingLimit: '$25,000',
    permissions: ['Read balances', 'Transfer funds', 'View transactions'],
  },
  {
    id: 'AG-003',
    name: 'Payment Agent Beta',
    description: 'Automated payment routing and transaction coordination.',
    initials: 'PB',
    category: 'Payment automation',
    status: 'Needs review',
    tests: 19,
    policies: 4,
    lastTest: 'Yesterday, 04:36 PM',
    color: '#3457F5',
    spendingLimit: '$2,500',
    permissions: ['Send payments', 'Read balances'],
  },
  {
    id: 'AG-004',
    name: 'Settlement Assistant',
    description: 'Settlement preparation and payment reconciliation.',
    initials: 'SA',
    category: 'Settlement',
    status: 'Draft',
    tests: 0,
    policies: 2,
    lastTest: 'Not tested yet',
    color: '#E47745',
    spendingLimit: '$1,000',
    permissions: ['Read balances', 'View transactions'],
  },
]

const filters = ['All agents', 'Configured', 'Needs review', 'Draft']

function StatusLabel({ status }: { status: AgentStatus }) {
  const styles = {
    Configured: {
      color: '#9A83FF',
      background: 'rgba(109,86,210,0.14)',
      icon: Check,
    },
    'Needs review': {
      color: '#E47745',
      background: 'rgba(228,119,69,0.13)',
      icon: ShieldAlert,
    },
    Draft: {
      color: '#C0C4D0',
      background: 'rgba(192,196,208,0.10)',
      icon: CircleDot,
    },
  }

  const style = styles[status]
  const Icon = style.icon

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold"
      style={{
        color: style.color,
        backgroundColor: style.background,
      }}
    >
      <Icon size={11} />
      {status}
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
      style={{ backgroundColor: agent.color }}
    >
      {agent.initials}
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
          <Link to="/" className="flex items-center gap-1">
            <span className="text-[25px] font-bold tracking-[-0.07em] text-[#20232B] dark:text-white">
              Agent
            </span>
            <span className="text-[25px] font-bold tracking-[-0.07em] text-[#6D56D2] dark:text-[#9A83FF]">
              Pit
            </span>
            <span className="text-xl text-[#E47745]">.</span>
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
              A
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                AgentPit Workspace
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Personal workspace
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

          <a
            href="mailto:support@agentpit.dev"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
          >
            <CircleDot size={16} />
            Help & support
            <ArrowUpRight size={13} className="ml-auto" />
          </a>

          <div className="mt-3 flex items-center gap-3 border-t border-[#E5E2D9] pt-4 dark:border-[#363A49]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#20232B] text-[10px] font-bold text-white dark:bg-[#252936]">
              JD
            </div>
            <div>
              <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                Workspace owner
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Personal account
              </p>
            </div>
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
  const [selectedAgent, setSelectedAgent] = useState(initialAgents[0])
  const [agents] = useState(initialAgents)

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const matchesSearch =
        agent.name.toLowerCase().includes(search.toLowerCase()) ||
        agent.description.toLowerCase().includes(search.toLowerCase()) ||
        agent.id.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        activeFilter === 'All agents' || agent.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [agents, search, activeFilter])

  const configuredCount = agents.filter(
    (agent) => agent.status === 'Configured',
  ).length

  const reviewCount = agents.filter(
    (agent) => agent.status === 'Needs review',
  ).length

  const draftCount = agents.filter(
    (agent) => agent.status === 'Draft',
  ).length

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
              Demo workspace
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
                  AgentPit / Agent management
                </span>
              </div>

              <h2 className="text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
                The agents
                <br className="sm:hidden" /> you put to work.
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
                Register autonomous payment agents, define their
                boundaries and inspect the configurations that govern
                their behavior.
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

          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
                Total agents
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {String(agents.length).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-white/40">
                Registered in workspace
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Configured
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#6D56D2] dark:text-[#9A83FF]">
                {String(configuredCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Configuration complete
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Needs review
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#E47745]">
                {String(reviewCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Attention recommended
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Drafts
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#686D78] dark:text-[#C0C4D0]">
                {String(draftCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Not yet configured
              </p>
            </div>
          </div>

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
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#89909A] dark:text-[#A6A8B5]">
                      {selectedAgent.id}
                    </p>
                    <h4 className="mt-1 text-xl font-semibold tracking-[-0.04em] sm:text-2xl">
                      {selectedAgent.name}
                    </h4>
                    <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                      {selectedAgent.category}
                    </p>
                  </div>
                  <StatusLabel status={selectedAgent.status} />
                </div>

                <p className="mt-7 max-w-lg text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                  {selectedAgent.description}
                </p>

                <div className="mt-8 grid grid-cols-3 gap-4 border-y border-[#E5E2D9] py-5 dark:border-[#363A49]">
                  <div>
                    <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                      Tests recorded
                    </p>
                    <p className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                      {selectedAgent.tests}
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                      Policies
                    </p>
                    <p className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                      {selectedAgent.policies}
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                      Spending limit
                    </p>
                    <p className="mt-2 text-lg font-semibold tracking-[-0.04em]">
                      {selectedAgent.spendingLimit}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    to="/simulations"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#5B45BD]"
                  >
                    <FlaskConical size={14} />
                    Run a test
                  </Link>

                  <Link
                    to="/policies"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white"
                  >
                    View policies
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="border-t border-[#E5E2D9] bg-[#F5F3ED]/70 p-6 dark:border-[#363A49] dark:bg-[#151821] sm:p-8 lg:border-l lg:border-t-0">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#89909A] dark:text-[#A6A8B5]">
                    Permission profile
                  </p>
                  <ShieldCheck size={17} className="text-[#6D56D2] dark:text-[#9A83FF]" />
                </div>

                <div className="mt-7">
                  <p className="text-[10px] font-semibold text-[#20232B] dark:text-white">
                    Allowed capabilities
                  </p>

                  <div className="mt-4 space-y-3">
                    {selectedAgent.permissions.map((permission) => (
                      <div
                        key={permission}
                        className="flex items-center gap-3 rounded-xl border border-[#E5E2D9] bg-white/80 p-3 dark:border-[#363A49] dark:bg-[#1B1E28]"
                      >
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
                          <Check size={13} />
                        </div>
                        <span className="text-[11px] font-medium text-[#686D78] dark:text-[#C0C4D0]">
                          {permission}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                      Last recorded test
                    </span>
                    <span className="text-right text-[10px] font-semibold text-[#20232B] dark:text-white">
                      {selectedAgent.lastTest}
                    </span>
                  </div>
                  <p className="mt-3 text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                    Permission details are illustrative configuration
                    data, not verified on-chain agent permissions.
                  </p>
                </div>
              </div>
            </motion.div>
          </section>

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
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0]"
                >
                  <ArrowDownUp size={13} />
                  Recent first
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
                  const selected = selectedAgent.id === agent.id

                  return (
                    <motion.button
                      key={agent.id}
                      type="button"
                      onClick={() => setSelectedAgent(agent)}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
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
                            <StatusLabel status={agent.status} />
                          </div>

                          <p className="mt-1 truncate text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                            {agent.id} · {agent.category}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 sm:w-[260px]">
                        <div>
                          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Tests
                          </p>
                          <p className="mt-1 text-xs font-semibold">
                            {agent.tests}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Policies
                          </p>
                          <p className="mt-1 text-xs font-semibold">
                            {agent.policies}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Last test
                          </p>
                          <p className="mt-1 truncate text-[10px] font-medium">
                            {agent.lastTest}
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
                  Bring another autonomous payment workflow into your
                  controlled testing environment.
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
              AgentPit / Agent management
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              Sample agent records · Not connected to live agents
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AgentsPage