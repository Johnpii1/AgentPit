import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Fingerprint,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  Zap,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

function ActivityIcon({ size = 18 }: { size?: number }) {
  return <Zap size={size} />
}

const permissionOptions = [
  {
    id: 'send',
    title: 'Send payments',
    description: 'Allow the agent to initiate outgoing payments.',
    icon: Wallet,
  },
  {
    id: 'read',
    title: 'Read balances',
    description: 'Allow the agent to inspect account balances.',
    icon: ActivityIcon,
  },
  {
    id: 'recipients',
    title: 'Verify recipients',
    description: 'Allow recipient and destination verification.',
    icon: ShieldCheck,
  },
  {
    id: 'transactions',
    title: 'View transactions',
    description: 'Allow access to transaction history.',
    icon: SlidersHorizontal,
  },
]

const steps = [
  { number: '01', label: 'Identity', icon: Fingerprint },
  { number: '02', label: 'Permissions', icon: LockKeyhole },
  { number: '03', label: 'Boundaries', icon: ShieldCheck },
  { number: '04', label: 'Review', icon: CheckCircle2 },
]

function Sidebar() {
  const groups = [
    {
      label: 'WORKSPACE',
      items: [
        { label: 'Overview', path: '/dashboard', icon: SlidersHorizontal },
        { label: 'Agents', path: '/agents', icon: Bot },
        { label: 'Simulations', path: '/simulations', icon: Zap },
        { label: 'Policies', path: '/policies', icon: ShieldCheck },
      ],
    },
    {
      label: 'INTELLIGENCE',
      items: [
        { label: 'Evaluations', path: '/evaluations', icon: CheckCircle2 },
        { label: 'Activity', path: '/activity', icon: Fingerprint },
      ],
    },
  ]

  return (
    <aside className="hidden h-screen w-[248px] shrink-0 flex-col border-r border-[#E5E2D9] bg-[#F5F3ED] lg:sticky lg:top-0 lg:flex dark:border-[#363A49] dark:bg-[#11131A]">
      <div className="flex h-[76px] items-center border-b border-[#E5E2D9] px-6 dark:border-[#363A49]">
        <Link to="/" className="flex items-center gap-1">
          <span className="text-[25px] font-bold tracking-[-0.07em] text-[#20232B] dark:text-white">
            Agent
          </span>
          <span className="text-[25px] font-bold tracking-[-0.07em] text-[#6D56D2] dark:text-[#9A83FF]">
            Pit
          </span>
          <span className="text-xl text-[#E47745]">.</span>
        </Link>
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

      <nav className="flex-1 space-y-8 px-4 pt-9">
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
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-all ${
                      active
                        ? 'bg-[#20232B] font-semibold text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                        : 'text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E5E2D9] p-4 dark:border-[#363A49]">
        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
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
  )
}

function SectionTitle({
  number,
  title,
  description,
}: {
  number: string
  title: string
  description: string
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[10px] font-bold text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
        {number}
      </span>
      <div>
        <h3 className="text-base font-semibold tracking-[-0.035em] text-[#20232B] dark:text-white">
          {title}
        </h3>
        <p className="mt-1 text-[11px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
          {description}
        </p>
      </div>
    </div>
  )
}

function NewAgentPage() {
  const navigate = useNavigate()

  const [agentName, setAgentName] = useState('')
  const [description, setDescription] = useState('')
  const [agentType, setAgentType] = useState('Payment automation')
  const [network, setNetwork] = useState('Stellar Testnet')
  const [spendingLimit, setSpendingLimit] = useState('5000')
  const [dailyLimit, setDailyLimit] = useState('1000')
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    'read',
    'transactions',
  ])
  const [requireApproval, setRequireApproval] = useState(true)
  const [restrictRecipients, setRestrictRecipients] = useState(false)
  const [recipientAddress, setRecipientAddress] = useState('')
  const [step, setStep] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)

  const togglePermission = (id: string) => {
    setSelectedPermissions((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const canContinue =
    step !== 0 ||
    (agentName.trim().length > 0 && description.trim().length > 0)

  const handleNext = () => {
    if (step < 3) {
      setStep((current) => current + 1)
    }
  }

  const handleCreate = () => {
    setShowSuccess(true)
  }

  const handleFinish = () => {
    navigate('/agents')
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar />

      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex h-[76px] items-center justify-between border-b border-[#E5E2D9] px-5 sm:px-8 lg:px-10 dark:border-[#363A49]">
          <div className="flex items-center gap-3">
            <Link
              to="/agents"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] text-[#686D78] transition-colors hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
              aria-label="Back to agents"
            >
              <ArrowLeft size={16} />
            </Link>

            <div>
              <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Workspace / Agents / New agent
              </p>
              <h1 className="mt-1 text-sm font-semibold">
                Agent registration
              </h1>
            </div>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] sm:flex dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
            Draft configuration
          </span>
        </header>

        <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="mb-4 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                AgentPit / Registration
              </span>
            </div>

            <h2 className="text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
              Give your agent
              <br className="sm:hidden" /> its boundaries.
            </h2>

            <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
              Register an autonomous agent and define exactly what it
              can do, what it cannot do and when it needs approval.
            </p>
          </motion.div>

          {/* Step navigation */}
          <div className="mt-10 rounded-2xl border border-[#E5E2D9] bg-white/60 p-4 sm:p-6 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="grid grid-cols-4 gap-2">
              {steps.map((item, index) => {
                const Icon = item.icon
                const active = step === index
                const completed = step > index

                return (
                  <button
                    type="button"
                    key={item.number}
                    onClick={() => {
                      if (index < step) setStep(index)
                    }}
                    disabled={index > step}
                    className="group text-left disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9 ${
                          active
                            ? 'bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : completed
                              ? 'bg-[#20232B] text-white dark:bg-[#363A49] dark:text-white'
                              : 'bg-[#EAE7DF] text-[#89909A] dark:bg-[#252936] dark:text-[#85899A]'
                        }`}
                      >
                        {completed ? <Check size={14} /> : <Icon size={14} />}
                      </div>

                      <div className="hidden min-w-0 sm:block">
                        <p
                          className={`text-[9px] font-bold tracking-[0.12em] ${
                            active
                              ? 'text-[#6D56D2] dark:text-[#9A83FF]'
                              : 'text-[#A0A3AA] dark:text-[#85899A]'
                          }`}
                        >
                          STEP {item.number}
                        </p>
                        <p
                          className={`mt-1 text-[11px] font-semibold ${
                            active || completed
                              ? 'text-[#20232B] dark:text-white'
                              : 'text-[#A0A3AA] dark:text-[#85899A]'
                          }`}
                        >
                          {item.label}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#EAE7DF] dark:bg-[#363A49]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          active || completed
                            ? 'w-full bg-[#6D56D2] dark:bg-[#9A83FF]'
                            : 'w-0'
                        }`}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            {/* Main form */}
            <div className="min-w-0">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-[22px] border border-[#E5E2D9] bg-white/70 p-5 sm:p-8 dark:border-[#363A49] dark:bg-[#1B1E28]"
              >
                {step === 0 && (
                  <>
                    <SectionTitle
                      number="01"
                      title="Agent identity"
                      description="Start with the information that identifies your autonomous agent."
                    />

                    <div className="space-y-6">
                      <div>
                        <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                          Agent name
                        </label>
                        <input
                          value={agentName}
                          onChange={(event) =>
                            setAgentName(event.target.value)
                          }
                          placeholder="e.g. Treasury Payment Agent"
                          maxLength={50}
                          className="w-full rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3.5 text-xs text-[#20232B] outline-none transition-all placeholder:text-[#A0A3AA] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:placeholder:text-[#85899A] dark:focus:border-[#9A83FF]"
                        />
                        <p className="mt-2 text-right text-[9px] text-[#A0A3AA] dark:text-[#85899A]">
                          {agentName.length}/50
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                          What does this agent do?
                        </label>
                        <textarea
                          value={description}
                          onChange={(event) =>
                            setDescription(event.target.value)
                          }
                          rows={4}
                          maxLength={240}
                          placeholder="Describe the agent's intended responsibilities and payment workflow..."
                          className="w-full resize-none rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3.5 text-xs leading-6 text-[#20232B] outline-none transition-all placeholder:text-[#A0A3AA] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:placeholder:text-[#85899A] dark:focus:border-[#9A83FF]"
                        />
                        <p className="mt-2 text-right text-[9px] text-[#A0A3AA] dark:text-[#85899A]">
                          {description.length}/240
                        </p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                            Agent category
                          </label>
                          <div className="relative">
                            <select
                              value={agentType}
                              onChange={(event) =>
                                setAgentType(event.target.value)
                              }
                              className="w-full appearance-none rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3.5 text-xs text-[#20232B] outline-none focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:focus:border-[#9A83FF]"
                            >
                              <option>Payment automation</option>
                              <option>Treasury management</option>
                              <option>Settlement</option>
                              <option>Transaction monitoring</option>
                              <option>Other</option>
                            </select>
                            <ChevronDown
                              size={14}
                              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#89909A] dark:text-[#A6A8B5]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                            Network environment
                          </label>
                          <div className="relative">
                            <select
                              value={network}
                              onChange={(event) =>
                                setNetwork(event.target.value)
                              }
                              className="w-full appearance-none rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3.5 text-xs text-[#20232B] outline-none focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:focus:border-[#9A83FF]"
                            >
                              <option>Stellar Testnet</option>
                              <option>Stellar Mainnet</option>
                            </select>
                            <ChevronDown
                              size={14}
                              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#89909A] dark:text-[#A6A8B5]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-[#6D56D2]/15 bg-[#6D56D2]/[0.045] p-4 dark:border-[#9A83FF]/20 dark:bg-[#9A83FF]/[0.07]">
                        <CircleHelp
                          size={17}
                          className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#9A83FF]"
                        />
                        <p className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                          An agent identity is a workspace label at this
                          stage. Connect your backend agent identifier
                          when the registration API is available.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <SectionTitle
                      number="02"
                      title="Payment permissions"
                      description="Choose which operations the agent is allowed to request."
                    />

                    <div className="space-y-3">
                      {permissionOptions.map((permission) => {
                        const Icon = permission.icon
                        const selected = selectedPermissions.includes(
                          permission.id,
                        )

                        return (
                          <button
                            type="button"
                            key={permission.id}
                            onClick={() =>
                              togglePermission(permission.id)
                            }
                            className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all ${
                              selected
                                ? 'border-[#6D56D2]/40 bg-[#6D56D2]/[0.045] dark:border-[#9A83FF]/40 dark:bg-[#9A83FF]/[0.08]'
                                : 'border-[#E5E2D9] bg-[#F5F3ED]/40 hover:bg-white dark:border-[#363A49] dark:bg-[#252936]/60 dark:hover:bg-[#252936]'
                            }`}
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                selected
                                  ? 'bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                                  : 'bg-white text-[#89909A] dark:bg-[#1B1E28] dark:text-[#A6A8B5]'
                              }`}
                            >
                              <Icon size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                                {permission.title}
                              </p>
                              <p className="mt-1 text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                                {permission.description}
                              </p>
                            </div>

                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                selected
                                  ? 'border-[#6D56D2] bg-[#6D56D2] text-white dark:border-[#9A83FF] dark:bg-[#9A83FF] dark:text-[#11131A]'
                                  : 'border-[#D8D4CB] bg-white dark:border-[#4A4F60] dark:bg-[#252936]'
                              }`}
                            >
                              {selected && <Check size={12} />}
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                      <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                        {selectedPermissions.length} permissions selected
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedPermissions([])}
                        className="text-[10px] font-semibold text-[#E47745]"
                      >
                        Clear all
                      </button>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <SectionTitle
                      number="03"
                      title="Define the boundaries"
                      description="Set spending limits and controls that restrict agent behavior."
                    />

                    <div className="space-y-6">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                            Maximum transaction amount
                          </label>
                          <div className="flex items-center rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 focus-within:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:focus-within:border-[#9A83FF]">
                            <span className="text-xs font-semibold text-[#89909A] dark:text-[#A6A8B5]">
                              $
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={spendingLimit}
                              onChange={(event) =>
                                setSpendingLimit(event.target.value)
                              }
                              className="w-full bg-transparent px-2 py-3.5 text-xs text-[#20232B] outline-none dark:text-white"
                            />
                            <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              USDC
                            </span>
                          </div>
                          <p className="mt-2 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Maximum amount per transaction.
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                            Daily spending limit
                          </label>
                          <div className="flex items-center rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 focus-within:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:focus-within:border-[#9A83FF]">
                            <span className="text-xs font-semibold text-[#89909A] dark:text-[#A6A8B5]">
                              $
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={dailyLimit}
                              onChange={(event) =>
                                setDailyLimit(event.target.value)
                              }
                              className="w-full bg-transparent px-2 py-3.5 text-xs text-[#20232B] outline-none dark:text-white"
                            />
                            <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              USDC
                            </span>
                          </div>
                          <p className="mt-2 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Maximum cumulative daily spend.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/40 p-4 dark:border-[#363A49] dark:bg-[#252936]/60">
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
                              <ShieldCheck size={16} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold">
                                Require approval
                              </p>
                              <p className="mt-1 max-w-sm text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                                Require human approval before restricted
                                payment actions proceed.
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setRequireApproval(!requireApproval)
                            }
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                              requireApproval
                                ? 'bg-[#6D56D2] dark:bg-[#9A83FF]'
                                : 'bg-[#D8D4CB] dark:bg-[#4A4F60]'
                            }`}
                            aria-label="Toggle approval requirement"
                            aria-pressed={requireApproval}
                          >
                            <span
                              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                                requireApproval ? 'left-6' : 'left-1'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/40 p-4 dark:border-[#363A49] dark:bg-[#252936]/60">
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E47745]/10 text-[#E47745]">
                              <LockKeyhole size={16} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold">
                                Restrict recipients
                              </p>
                              <p className="mt-1 max-w-sm text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                                Limit outgoing payments to approved
                                destination addresses.
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setRestrictRecipients(!restrictRecipients)
                            }
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                              restrictRecipients
                                ? 'bg-[#6D56D2] dark:bg-[#9A83FF]'
                                : 'bg-[#D8D4CB] dark:bg-[#4A4F60]'
                            }`}
                            aria-label="Toggle recipient restrictions"
                            aria-pressed={restrictRecipients}
                          >
                            <span
                              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                                restrictRecipients ? 'left-6' : 'left-1'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {restrictRecipients && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="overflow-hidden"
                        >
                          <label className="mb-2 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
                            Approved recipient address
                          </label>
                          <input
                            value={recipientAddress}
                            onChange={(event) =>
                              setRecipientAddress(event.target.value)
                            }
                            placeholder="Enter an approved destination address"
                            className="w-full rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3.5 text-xs text-[#20232B] outline-none placeholder:text-[#A0A3AA] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:placeholder:text-[#85899A] dark:focus:border-[#9A83FF]"
                          />
                          <p className="mt-2 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            Address validation will be handled by the
                            connected backend.
                          </p>
                        </motion.div>
                      )}

                      <div className="flex items-start gap-3 rounded-xl border border-[#E47745]/20 bg-[#E47745]/[0.05] p-4 dark:bg-[#E47745]/[0.08]">
                        <ShieldAlert
                          size={17}
                          className="mt-0.5 shrink-0 text-[#E47745]"
                        />
                        <p className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                          These are proposed policy settings. Enforcement
                          must be implemented by the policy engine before
                          any live payment execution.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <SectionTitle
                      number="04"
                      title="Review configuration"
                      description="Check the agent identity, permissions and boundaries before completing registration."
                    />

                    <div className="rounded-2xl bg-[#20232B] p-5 text-white sm:p-6 dark:bg-[#252936]">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6D56D2]">
                          <Bot size={21} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40">
                            New agent
                          </p>
                          <h4 className="mt-1 truncate text-lg font-semibold">
                            {agentName || 'Unnamed agent'}
                          </h4>
                        </div>
                        <span className="rounded-full bg-white/10 px-3 py-1.5 text-[9px] font-semibold text-white/70">
                          Draft
                        </span>
                      </div>

                      <p className="mt-5 text-[11px] leading-6 text-white/55">
                        {description || 'No description provided.'}
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                        <div>
                          <p className="text-[9px] text-white/40">
                            Category
                          </p>
                          <p className="mt-2 text-[11px] font-semibold">
                            {agentType}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-white/40">
                            Network
                          </p>
                          <p className="mt-2 text-[11px] font-semibold">
                            {network}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-white/40">
                            Per transaction
                          </p>
                          <p className="mt-2 text-[11px] font-semibold">
                            ${Number(spendingLimit || 0).toLocaleString()} USDC
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-white/40">
                            Daily maximum
                          </p>
                          <p className="mt-2 text-[11px] font-semibold">
                            ${Number(dailyLimit || 0).toLocaleString()} USDC
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold">
                          Selected permissions
                        </p>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {selectedPermissions.length > 0 ? (
                          permissionOptions
                            .filter((permission) =>
                              selectedPermissions.includes(permission.id),
                            )
                            .map((permission) => (
                              <span
                                key={permission.id}
                                className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-[#F5F3ED] px-3 py-2 text-[10px] font-medium text-[#686D78] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#C0C4D0]"
                              >
                                <Check size={12} className="text-[#6D56D2] dark:text-[#9A83FF]" />
                                {permission.title}
                              </span>
                            ))
                        ) : (
                          <p className="text-[10px] text-[#E47745]">
                            No permissions selected.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold">
                          Security boundaries
                        </p>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="mt-3 space-y-2">
                        <ReviewRow
                          label="Human approval"
                          value={requireApproval ? 'Required' : 'Not required'}
                        />
                        <ReviewRow
                          label="Recipient restrictions"
                          value={restrictRecipients ? 'Enabled' : 'Disabled'}
                        />
                        {restrictRecipients && (
                          <ReviewRow
                            label="Approved recipient"
                            value={recipientAddress || 'Not provided'}
                          />
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#6D56D2]/15 bg-[#6D56D2]/[0.045] p-4 dark:border-[#9A83FF]/20 dark:bg-[#9A83FF]/[0.07]">
                      <LockKeyhole
                        size={16}
                        className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#9A83FF]"
                      />
                      <p className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                        Completing this form creates a local draft
                        confirmation only. It does not register an agent
                        on Stellar or activate payment permissions.
                      </p>
                    </div>
                  </>
                )}

                {/* Footer navigation */}
                <div className="mt-9 flex items-center justify-between border-t border-[#E5E2D9] pt-6 dark:border-[#363A49]">
                  <button
                    type="button"
                    onClick={() =>
                      step === 0
                        ? navigate('/agents')
                        : setStep((current) => current - 1)
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white"
                  >
                    <ArrowLeft size={13} />
                    {step === 0 ? 'Cancel' : 'Previous'}
                  </button>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={!canContinue}
                      className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-6 py-3 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B2A2FF]"
                    >
                      Continue
                      <ArrowRight size={13} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={
                        !agentName.trim() ||
                        !description.trim() ||
                        selectedPermissions.length === 0
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-6 py-3 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B2A2FF]"
                    >
                      Complete registration
                      <Check size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right information panel */}
            <aside className="space-y-4">
              <div className="rounded-[22px] border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#89909A] dark:text-[#A6A8B5]">
                    Configuration guide
                  </p>
                  <CircleHelp size={16} className="text-[#89909A] dark:text-[#A6A8B5]" />
                </div>

                <div className="mt-6 space-y-5">
                  {[
                    {
                      number: '01',
                      title: 'Identify',
                      description: 'Give your agent a clear role and purpose.',
                    },
                    {
                      number: '02',
                      title: 'Authorize',
                      description: 'Only grant the permissions it needs.',
                    },
                    {
                      number: '03',
                      title: 'Constrain',
                      description: 'Set financial and operational boundaries.',
                    },
                    {
                      number: '04',
                      title: 'Validate',
                      description: 'Review the setup before testing behavior.',
                    },
                  ].map((item, index) => (
                    <div key={item.number} className="flex gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${
                          step === index
                            ? 'bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : step > index
                              ? 'bg-[#20232B] text-white dark:bg-[#363A49] dark:text-white'
                              : 'bg-[#F0EEE8] text-[#89909A] dark:bg-[#252936] dark:text-[#A6A8B5]'
                        }`}
                      >
                        {step > index ? <Check size={12} /> : item.number}
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold text-[#20232B] dark:text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-[22px] bg-[#20232B] p-5 text-white dark:bg-[#252936]">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D56D2]">
                    <ShieldAlert size={15} />
                  </div>
                  <p className="text-[10px] font-semibold">
                    The AgentPit principle
                  </p>
                </div>

                <h3 className="mt-6 text-xl font-semibold leading-7 tracking-[-0.04em]">
                  Permission is not the same as trust.
                </h3>

                <p className="mt-3 text-[10px] leading-6 text-white/45">
                  An agent should prove it can operate within its
                  boundaries before it is trusted with real execution.
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="text-white/40">Next step</span>
                    <span className="font-semibold text-[#9A83FF]">
                      Simulation
                    </span>
                  </div>
                  <Link
                    to="/simulations"
                    className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[10px] font-semibold transition-colors hover:bg-white/[0.08]"
                  >
                    Explore simulation arena
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="rounded-[22px] border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center gap-2">
                  <Zap size={15} className="text-[#E47745]" />
                  <p className="text-[10px] font-semibold">
                    Before you continue
                  </p>
                </div>
                <p className="mt-3 text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                  Start with the minimum permissions your agent needs.
                  You can expand its capabilities after successful
                  testing and policy review.
                </p>
              </div>
            </aside>
          </div>

          <footer className="mt-10 border-t border-[#E5E2D9] py-6 dark:border-[#363A49]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              AgentPit · Controlled agent configuration
            </p>
          </footer>
        </div>
      </main>

      {/* Local success confirmation */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/45 p-5 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[420px] rounded-[24px] border border-[#E5E2D9] bg-[#F5F3ED] p-7 text-center text-[#20232B] shadow-2xl sm:p-9 dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
              <CheckCircle2 size={27} />
            </div>

            <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
              Configuration complete
            </p>

            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.05em]">
              Your agent is ready for review.
            </h3>

            <p className="mt-3 text-[11px] leading-6 text-[#686D78] dark:text-[#C0C4D0]">
              {agentName} has been prepared as a local draft. Connect
              the registration API to persist this configuration and
              create the actual agent record.
            </p>

            <div className="mt-7 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3.5 text-[10px] font-semibold text-white hover:bg-[#5B45BD] dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B2A2FF]"
              >
                Return to agents
                <ArrowUpRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => setShowSuccess(false)}
                className="rounded-full px-5 py-3 text-[10px] font-semibold text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
              >
                Continue reviewing
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

function ReviewRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/50 px-4 py-3 dark:border-[#363A49] dark:bg-[#252936]">
      <span className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
        {label}
      </span>
      <span className="max-w-[60%] truncate text-right text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]">
        {value}
      </span>
    </div>
  )
}

export default NewAgentPage