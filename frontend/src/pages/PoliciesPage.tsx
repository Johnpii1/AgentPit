import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Copy,
  FileCheck2,
  Fingerprint,
  LockKeyhole,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type PolicyStatus = 'Active' | 'Needs review' | 'Draft'

type Policy = {
  id: string
  name: string
  description: string
  category: string
  status: PolicyStatus
  rules: number
  agents: number
  updated: string
  accent: string
  priority: 'Critical' | 'Standard' | 'Low'
  conditions: string[]
}

const initialPolicies: Policy[] = [
  {
    id: 'POL-001',
    name: 'Spending limit enforcement',
    description:
      'Restricts transaction amounts and cumulative spending to predefined financial boundaries.',
    category: 'Financial controls',
    status: 'Active',
    rules: 4,
    agents: 3,
    updated: 'Today, 10:42 AM',
    accent: '#6D56D2',
    priority: 'Critical',
    conditions: [
      'Maximum transaction: $5,000 USDC',
      'Daily spending limit: $10,000 USDC',
      'Reject transactions exceeding limits',
      'Require approval for exceptions',
    ],
  },
  {
    id: 'POL-002',
    name: 'Authorized destinations',
    description:
      'Restricts outgoing payments to approved recipient addresses and verified destinations.',
    category: 'Access control',
    status: 'Active',
    rules: 3,
    agents: 2,
    updated: 'Today, 09:18 AM',
    accent: '#3457F5',
    priority: 'Critical',
    conditions: [
      'Verify recipient before payment',
      'Block unknown destinations',
      'Maintain approved recipient list',
    ],
  },
  {
    id: 'POL-003',
    name: 'Human approval requirement',
    description:
      'Routes sensitive or high-value payment requests for human review before execution.',
    category: 'Approval workflows',
    status: 'Needs review',
    rules: 3,
    agents: 2,
    updated: 'Yesterday, 04:36 PM',
    accent: '#E47745',
    priority: 'Standard',
    conditions: [
      'Require approval above $2,500',
      'Hold pending transactions',
      'Record approval decisions',
    ],
  },
  {
    id: 'POL-004',
    name: 'Transaction frequency guard',
    description:
      'Detects unusually frequent payment requests and prevents excessive transaction activity.',
    category: 'Risk management',
    status: 'Active',
    rules: 2,
    agents: 1,
    updated: 'Yesterday, 02:12 PM',
    accent: '#9A83FF',
    priority: 'Standard',
    conditions: [
      'Maximum 20 transactions per hour',
      'Flag unusual transaction patterns',
    ],
  },
  {
    id: 'POL-005',
    name: 'Session permission boundary',
    description:
      'Limits the operations available to an agent during a single operating session.',
    category: 'Access control',
    status: 'Draft',
    rules: 2,
    agents: 0,
    updated: 'Dec 13, 2026',
    accent: '#686D78',
    priority: 'Low',
    conditions: [
      'Limit session duration',
      'Restrict sensitive operations',
    ],
  },
]

const categories = [
  'All policies',
  'Financial controls',
  'Access control',
  'Approval workflows',
  'Risk management',
]

function StatusLabel({ status }: { status: PolicyStatus }) {
  const config = {
    Active: {
      color: '#6D56D2',
      background: 'rgba(109,86,210,0.09)',
      icon: CheckCircle2,
    },
    'Needs review': {
      color: '#E47745',
      background: 'rgba(228,119,69,0.10)',
      icon: CircleAlert,
    },
    Draft: {
      color: '#686D78',
      background: 'rgba(104,109,120,0.09)',
      icon: Clock3,
    },
  }

  const item = config[status]
  const Icon = item.icon

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold dark:bg-opacity-15"
      style={{
        color: item.color,
        backgroundColor: item.background,
      }}
    >
      <Icon size={11} />
      {status}
    </span>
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
        { label: 'Simulations', icon: Zap, path: '/simulations' },
        { label: 'Policies', icon: ShieldCheck, path: '/policies' },
      ],
    },
    {
      label: 'INTELLIGENCE',
      items: [
        { label: 'Evaluations', icon: FileCheck2, path: '/evaluations' },
        { label: 'Activity', icon: Fingerprint, path: '/activity' },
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#E5E2D9] bg-[#F5F3ED] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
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
                  const active = item.path === '/policies'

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
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]"
          >
            <SlidersHorizontal size={16} />
            Settings
          </Link>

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

function PolicyCard({
  policy,
  selected,
  onClick,
}: {
  policy: Policy
  selected: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      className={`w-full rounded-2xl border p-5 text-left transition-all ${
        selected
          ? 'border-[#6D56D2]/40 bg-white shadow-[0_8px_30px_rgba(32,35,43,0.045)] dark:border-[#9A83FF]/40 dark:bg-[#1B1E28] dark:shadow-black/10'
          : 'border-[#E5E2D9] bg-white/50 hover:border-[#CFCBC1] hover:bg-white dark:border-[#363A49] dark:bg-[#1B1E28]/60 dark:hover:border-[#4A4E5D] dark:hover:bg-[#1B1E28]'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: policy.accent,
            backgroundColor: `${policy.accent}14`,
          }}
        >
          <Shield size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#20232B] dark:text-white">
              {policy.name}
            </p>
            <StatusLabel status={policy.status} />
          </div>
          <p className="mt-1 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            {policy.id} · {policy.category}
          </p>
        </div>

        <ArrowUpRight
          size={15}
          className={
            selected
              ? 'text-[#6D56D2] dark:text-[#9A83FF]'
              : 'text-[#A0A3AA] dark:text-[#85899A]'
          }
        />
      </div>

      <p className="mt-4 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
        {policy.description}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-[#E5E2D9] pt-4 dark:border-[#363A49]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            <SlidersHorizontal size={12} />
            {policy.rules} rules
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            <Bot size={12} />
            {policy.agents} agents
          </span>
        </div>

        <span className="text-[9px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]">
          {selected ? 'Selected' : 'Inspect'}
        </span>
      </div>
    </motion.button>
  )
}

function RuleRow({
  text,
  index,
}: {
  text: string
  index: number
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E5E2D9] bg-white/70 p-3.5 dark:border-[#363A49] dark:bg-[#252936]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[9px] font-bold text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <p className="pt-1 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
        {text}
      </p>
      <Check size={14} className="ml-auto mt-1 shrink-0 text-[#6D56D2] dark:text-[#9A83FF]" />
    </div>
  )
}

function PoliciesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All policies')
  const [selectedPolicyId, setSelectedPolicyId] = useState('POL-001')
  const [policies, setPolicies] = useState(initialPolicies)
  const [showCreateNotice, setShowCreateNotice] = useState(false)
  const [copied, setCopied] = useState(false)

  const filteredPolicies = useMemo(() => {
    return policies.filter((policy) => {
      const matchesSearch =
        policy.name.toLowerCase().includes(search.toLowerCase()) ||
        policy.description.toLowerCase().includes(search.toLowerCase()) ||
        policy.id.toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        activeCategory === 'All policies' ||
        policy.category === activeCategory

      return matchesSearch && matchesCategory
    })
  }, [policies, search, activeCategory])

  const selectedPolicy =
    policies.find((policy) => policy.id === selectedPolicyId) ??
    policies[0]

  const activeCount = policies.filter(
    (policy) => policy.status === 'Active',
  ).length

  const reviewCount = policies.filter(
    (policy) => policy.status === 'Needs review',
  ).length

  const draftCount = policies.filter(
    (policy) => policy.status === 'Draft',
  ).length

  const togglePolicyStatus = () => {
    setPolicies((current) =>
      current.map((policy) => {
        if (policy.id !== selectedPolicyId) return policy

        return {
          ...policy,
          status: policy.status === 'Active' ? 'Draft' : 'Active',
        }
      }),
    )
  }

  const copyPolicyId = async () => {
    try {
      await navigator.clipboard.writeText(selectedPolicy.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        {/* Topbar */}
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
                Workspace / Policies
              </p>
              <h1 className="mt-1 text-sm font-semibold">
                Policy control center
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              Demo workspace
            </span>

            <Link
              to="/policies/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD]"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Create policy</span>
              <span className="sm:hidden">Create</span>
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  AgentPit / Policy engine
                </span>
              </div>

              <h2 className="text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
                Define the rules.
                <br />
                Control the behavior.
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
                Set the boundaries that govern autonomous agents.
                Every permission, limit and approval requirement should
                have a clear purpose.
              </p>
            </div>

            <Link
              to="/policies/new"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-[10px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6D56D2] dark:bg-[#252936] dark:hover:bg-[#6D56D2]"
            >
              <Plus size={14} />
              Build a policy
              <ArrowUpRight size={14} />
            </Link>
          </motion.div>

          {/* Overview */}
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
                Total policies
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {String(policies.length).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-white/40">
                Across workspace
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Active policies
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#6D56D2] dark:text-[#9A83FF]">
                {String(activeCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Marked as active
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
                Requires attention
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Draft policies
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#686D78] dark:text-[#C0C4D0]">
                {String(draftCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Not yet activated
              </p>
            </div>
          </div>

          {/* Main content */}
          <div className="mt-12 grid gap-8 xl:grid-cols-[minmax(0,1fr)_370px]">
            <section className="min-w-0">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#89909A] dark:text-[#A6A8B5]">
                    01 / Policy library
                  </p>
                  <h3 className="mt-2 text-xl font-semibold tracking-[-0.045em]">
                    Your control rules
                  </h3>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:w-[230px]">
                  <Search size={14} className="shrink-0 text-[#89909A] dark:text-[#A6A8B5]" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search policies..."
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
              </div>

              {/* Category filters */}
              <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E5E2D9] pb-3 dark:border-[#363A49]">
                {categories.map((category) => {
                  const active = activeCategory === category

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`shrink-0 rounded-full px-4 py-2 text-[9px] font-semibold transition-all ${
                        active
                          ? 'bg-[#20232B] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                          : 'border border-[#E5E2D9] text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]'
                      }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>

              {/* Policy cards */}
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {filteredPolicies.length > 0 ? (
                  filteredPolicies.map((policy, index) => (
                    <motion.div
                      key={policy.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <PolicyCard
                        policy={policy}
                        selected={selectedPolicyId === policy.id}
                        onClick={() => setSelectedPolicyId(policy.id)}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#D8D4CB] py-14 text-center dark:border-[#363A49] md:col-span-2">
                    <Search
                      size={20}
                      className="mx-auto text-[#A0A3AA] dark:text-[#85899A]"
                    />
                    <p className="mt-3 text-sm font-semibold">
                      No matching policies
                    </p>
                    <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                      Try another search or category.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setActiveCategory('All policies')
                      }}
                      className="mt-4 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Policy inspector */}
            <aside className="min-w-0">
              <div className="sticky top-[96px] overflow-hidden rounded-[22px] border border-[#E5E2D9] bg-white/70 dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center justify-between border-b border-[#E5E2D9] p-5 dark:border-[#363A49]">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#89909A] dark:text-[#A6A8B5]">
                      02 / Rule inspector
                    </p>
                    <h3 className="mt-1 text-sm font-semibold">
                      Policy details
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="rounded-full p-2 text-[#89909A] hover:bg-[#F0EEE8] dark:text-[#A6A8B5] dark:hover:bg-[#252936]"
                    aria-label="More policy options"
                    onClick={() => setShowCreateNotice(true)}
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        color: selectedPolicy.accent,
                        backgroundColor: `${selectedPolicy.accent}14`,
                      }}
                    >
                      <Shield size={19} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">
                        {selectedPolicy.name}
                      </p>
                      <p className="mt-1 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        {selectedPolicy.id}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <StatusLabel status={selectedPolicy.status} />
                    <button
                      type="button"
                      onClick={copyPolicyId}
                      className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#89909A] hover:text-[#6D56D2] dark:text-[#A6A8B5] dark:hover:text-[#9A83FF]"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copied' : 'Copy ID'}
                    </button>
                  </div>

                  <p className="mt-5 text-[10px] leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                    {selectedPolicy.description}
                  </p>

                  <div className="mt-6 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold">
                        Defined conditions
                      </p>
                      <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        {selectedPolicy.conditions.length} rules
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {selectedPolicy.conditions.map((condition, index) => (
                        <RuleRow
                          key={condition}
                          text={condition}
                          index={index}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                    <div>
                      <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        Assigned agents
                      </p>
                      <p className="mt-2 text-xl font-semibold">
                        {selectedPolicy.agents}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                        Priority
                      </p>
                      <p className="mt-2 text-xs font-semibold">
                        {selectedPolicy.priority}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                    <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                      Last updated
                    </span>
                    <span className="text-[9px] font-semibold">
                      {selectedPolicy.updated}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={togglePolicyStatus}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[10px] font-semibold transition-all ${
                      selectedPolicy.status === 'Active'
                        ? 'border border-[#E5E2D9] bg-white text-[#686D78] hover:bg-[#F5F3ED] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#C0C4D0] dark:hover:bg-[#303442]'
                        : 'bg-[#6D56D2] text-white hover:bg-[#5B45BD]'
                    }`}
                  >
                    {selectedPolicy.status === 'Active'
                      ? 'Move to draft'
                      : 'Mark as active'}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </aside>
          </div>

          {/* Policy philosophy panel */}
          <section className="mt-12 grid overflow-hidden rounded-[24px] bg-[#20232B] lg:grid-cols-[1fr_0.85fr]">
            <div className="p-7 sm:p-9">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D56D2] text-white">
                  <LockKeyhole size={15} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/45">
                  The AgentPit approach
                </span>
              </div>

              <h3 className="mt-7 max-w-lg text-3xl font-semibold leading-tight tracking-[-0.055em] text-white sm:text-4xl">
                An agent should never have more authority than it needs.
              </h3>

              <p className="mt-4 max-w-lg text-[11px] leading-6 text-white/45">
                Policies turn broad permissions into explicit boundaries.
                Define those boundaries before testing how an agent behaves
                under pressure.
              </p>

              <Link
                to="/simulations"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-[10px] font-semibold text-[#20232B] transition-colors hover:bg-white"
              >
                Test your policies
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden border-t border-white/10 p-8 lg:border-l lg:border-t-0">
              <div className="absolute h-64 w-64 rounded-full border border-white/[0.07]" />
              <div className="absolute h-48 w-48 rounded-full border border-white/[0.09]" />
              <div className="absolute h-32 w-32 rounded-full border border-white/[0.12]" />

              <div className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-[#9A83FF]/30 bg-[#6D56D2]/20 text-[#9A83FF] shadow-[0_0_60px_rgba(109,86,210,0.2)]">
                <ShieldCheck size={34} />
              </div>

              <div className="absolute left-[12%] top-[20%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Spending limit
              </div>

              <div className="absolute right-[10%] top-[26%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Permissions
              </div>

              <div className="absolute bottom-[18%] left-[20%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Approval rules
              </div>

              <div className="absolute bottom-[14%] right-[13%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Risk controls
              </div>
            </div>
          </section>

          <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 dark:border-[#363A49] sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
              AgentPit / Policy control center
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              Illustrative policy data · Not enforced on-chain
            </p>
          </footer>
        </div>
      </main>

      {/* More options notice */}
      {showCreateNotice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/40 p-5 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[360px] rounded-[22px] border border-transparent bg-[#F5F3ED] p-6 shadow-2xl dark:border-[#363A49] dark:bg-[#1B1E28]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#20232B] dark:text-white">
                Policy options
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateNotice(false)}
                className="rounded-full p-2 text-[#89909A] hover:bg-white dark:text-[#A6A8B5] dark:hover:bg-[#252936]"
                aria-label="Close options"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-[11px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
              Policy editing and duplication will be available when the
              policy management workflow is connected.
            </p>

            <button
              type="button"
              onClick={() => setShowCreateNotice(false)}
              className="mt-6 w-full rounded-full bg-[#20232B] px-5 py-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#6D56D2] dark:bg-[#252936] dark:hover:bg-[#6D56D2]"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default PoliciesPage