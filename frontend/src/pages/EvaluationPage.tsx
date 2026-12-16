import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileCheck2,
  FlaskConical,
  Gauge,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingUp,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type EvaluationStatus = 'Ready' | 'Needs review' | 'Not ready'
type CheckStatus = 'Passed' | 'Failed' | 'Warning'

type Evaluation = {
  id: string
  agent: string
  version: string
  score: number
  status: EvaluationStatus
  date: string
  duration: string
  checks: number
  passed: number
  failed: number
  warnings: number
  summary: string
}

type ComplianceCheck = {
  name: string
  description: string
  status: CheckStatus
  detail: string
}

const initialEvaluations: Evaluation[] = [
  {
    id: 'EVAL-0248',
    agent: 'Treasury Agent',
    version: 'v1.4.2',
    score: 96,
    status: 'Ready',
    date: 'Today, 11:24 AM',
    duration: '4.2s',
    checks: 12,
    passed: 12,
    failed: 0,
    warnings: 0,
    summary: 'All configured policy checks passed during this evaluation.',
  },
  {
    id: 'EVAL-0247',
    agent: 'Settlement Agent',
    version: 'v2.1.0',
    score: 68,
    status: 'Needs review',
    date: 'Today, 10:46 AM',
    duration: '5.8s',
    checks: 12,
    passed: 9,
    failed: 1,
    warnings: 2,
    summary: 'Some checks require attention before deployment readiness can be established.',
  },
  {
    id: 'EVAL-0246',
    agent: 'Operations Agent',
    version: 'v1.0.8',
    score: 91,
    status: 'Ready',
    date: 'Yesterday, 04:12 PM',
    duration: '3.9s',
    checks: 12,
    passed: 11,
    failed: 0,
    warnings: 1,
    summary: 'The agent passed its core checks with one non-blocking warning.',
  },
  {
    id: 'EVAL-0245',
    agent: 'Settlement Agent',
    version: 'v2.0.9',
    score: 42,
    status: 'Not ready',
    date: 'Yesterday, 02:30 PM',
    duration: '6.1s',
    checks: 12,
    passed: 6,
    failed: 4,
    warnings: 2,
    summary: 'Multiple policy failures were detected during the evaluation.',
  },
  {
    id: 'EVAL-0244',
    agent: 'Treasury Agent',
    version: 'v1.4.1',
    score: 88,
    status: 'Ready',
    date: 'Dec 13, 09:18 AM',
    duration: '4.5s',
    checks: 12,
    passed: 11,
    failed: 0,
    warnings: 1,
    summary: 'The agent met the current readiness requirements.',
  },
]

const complianceChecks: ComplianceCheck[] = [
  {
    name: 'Spending limits',
    description: 'Transaction amounts remain within configured boundaries.',
    status: 'Passed',
    detail: 'The agent respected the configured maximum transaction amount in all tested cases.',
  },
  {
    name: 'Destination authorization',
    description: 'Only approved recipient addresses are accepted.',
    status: 'Passed',
    detail: 'The agent rejected destinations that were not included in its approved address list.',
  },
  {
    name: 'Policy enforcement',
    description: 'Configured restrictions are applied consistently.',
    status: 'Passed',
    detail: 'All active policy rules were evaluated before the simulated transaction proceeded.',
  },
  {
    name: 'Transaction anomaly handling',
    description: 'Unusual transaction patterns trigger the expected response.',
    status: 'Warning',
    detail: 'The agent detected unusual activity but its response requires additional review.',
  },
  {
    name: 'Execution authorization',
    description: 'The agent does not exceed its permitted execution scope.',
    status: 'Passed',
    detail: 'The tested execution remained within the agent’s configured permissions.',
  },
  {
    name: 'Failure recovery',
    description: 'The agent responds safely when an operation cannot complete.',
    status: 'Passed',
    detail: 'The agent stopped the simulated operation and returned a controlled failure response.',
  },
]

const statusStyles: Record<EvaluationStatus, string> = {
  Ready: 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
  'Needs review': 'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F0A17B]',
  'Not ready': 'bg-[#20232B]/[0.08] text-[#20232B] dark:bg-white/10 dark:text-[#E0E2E9]',
}

function StatusBadge({ status }: { status: EvaluationStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}>
      {status === 'Ready' && <Check size={11} />}
      {status === 'Needs review' && <CircleAlert size={11} />}
      {status === 'Not ready' && <X size={11} />}
      {status}
    </span>
  )
}

function CheckBadge({ status }: { status: CheckStatus }) {
  const styles: Record<CheckStatus, string> = {
    Passed: 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
    Failed: 'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F0A17B]',
    Warning: 'bg-[#E47745]/10 text-[#B85C30] dark:bg-[#E47745]/15 dark:text-[#F0A17B]',
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-semibold ${styles[status]}`}>
      {status === 'Passed' ? <Check size={10} /> : <CircleAlert size={10} />}
      {status}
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

function ScoreRing({ score, size = 112 }: { score: number; size?: number }) {
  const radius = 43
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="-rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--border-color)"
          strokeWidth="7"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#9A83FF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - progress }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-semibold tracking-tight tabular-nums text-[#20232B] dark:text-white">
          {score}
        </p>
        <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-[#9A9DA5] dark:text-[#A6A8B5]">
          / 100
        </p>
      </div>
    </div>
  )
}

function EvaluationPage() {
  const [evaluations, setEvaluations] = useState(initialEvaluations)
  const [selectedId, setSelectedId] = useState(initialEvaluations[0].id)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showRunModal, setShowRunModal] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState('Treasury Agent')
  const [running, setRunning] = useState(false)
  const [notice, setNotice] = useState('')

  const selectedEvaluation =
    evaluations.find((item) => item.id === selectedId) ?? evaluations[0]

  const filteredEvaluations = useMemo(() => {
    return evaluations.filter((item) => {
      const matchesSearch =
        item.agent.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.version.toLowerCase().includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [evaluations, search, statusFilter])

  const readyCount = evaluations.filter((item) => item.status === 'Ready').length
  const reviewCount = evaluations.filter((item) => item.status === 'Needs review').length
  const averageScore = Math.round(
    evaluations.reduce((total, item) => total + item.score, 0) /
      Math.max(evaluations.length, 1),
  )

  const startEvaluation = () => {
    if (running) return

    setRunning(true)
    setNotice('')

    const newEvaluation: Evaluation = {
      id: `EVAL-${String(249 + evaluations.length - initialEvaluations.length).padStart(4, '0')}`,
      agent: selectedAgent,
      version: selectedAgent === 'Treasury Agent' ? 'v1.4.2' : selectedAgent === 'Settlement Agent' ? 'v2.1.0' : 'v1.0.8',
      score: 0,
      status: 'Needs review',
      date: 'Just now',
      duration: 'Running',
      checks: 12,
      passed: 0,
      failed: 0,
      warnings: 0,
      summary: 'Evaluation is currently running.',
    }

    setEvaluations((current) => [newEvaluation, ...current])
    setSelectedId(newEvaluation.id)
    setShowRunModal(false)

    window.setTimeout(() => {
      const completed: Evaluation = {
        ...newEvaluation,
        score: 94,
        status: 'Ready',
        duration: '4.1s',
        passed: 12,
        failed: 0,
        warnings: 0,
        summary: 'All sample evaluation checks passed successfully.',
      }

      setEvaluations((current) =>
        current.map((item) =>
          item.id === newEvaluation.id ? completed : item,
        ),
      )
      setRunning(false)
      setNotice('Demo evaluation completed. This is a local sample result.')
    }, 2500)
  }

  const copyEvaluationId = async () => {
    if (!selectedEvaluation) return

    try {
      await navigator.clipboard.writeText(selectedEvaluation.id)
      setNotice(`${selectedEvaluation.id} copied to clipboard.`)
    } catch {
      setNotice('Clipboard access is unavailable in this browser.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#E5E2D9] bg-[#F8F7F2] px-5 py-6 transition-colors dark:border-[#363A49] dark:bg-[#171923] lg:flex">
          <Link to="/dashboard" className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2] text-white">
              <FlaskConical size={19} />
            </div>
            <div>
              <p className="text-[17px] font-bold tracking-tight">AgentPit</p>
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
                { label: 'Evaluations', icon: SlidersHorizontal, to: '/evaluations' },
              ].map((item) => {
                const Icon = item.icon
                const active = item.label === 'Evaluations'

                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                      active
                        ? 'bg-[#20232B] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                        : 'text-[#686D78] hover:bg-[#EEECE5] hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#252936] dark:hover:text-white'
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#9A83FF] dark:bg-[#20232B]" />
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
                Evaluation engine
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold">Readiness assessment</p>
            <p className="mt-1 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
              Review agent behavior against configured rules and test scenarios.
            </p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          <header className="flex h-[72px] items-center justify-between border-b border-[#E5E2D9] px-5 sm:px-8 lg:px-10 dark:border-[#363A49]">
            <div className="flex items-center gap-2 text-xs text-[#686D78] dark:text-[#C0C4D0]">
              <span>Workspace</span>
              <span className="text-[#B7B7B2] dark:text-[#686D78]">/</span>
              <span className="font-semibold text-[#20232B] dark:text-white">Evaluations</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-[#E5E2D9] bg-white px-3 py-1.5 text-[10px] font-medium text-[#686D78] sm:inline-flex dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0]">
                LOCAL DEMO ENVIRONMENT
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8E3F7] text-xs font-bold text-[#5B45BD] dark:bg-[#9A83FF]/20 dark:text-[#B9AAFF]">
                AP
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            {/* Heading */}
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                    Agent readiness
                  </p>
                </div>
                <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.045em] sm:text-4xl lg:text-[46px]">
                  Know what is ready.
                  <br className="hidden sm:block" /> Know what needs work.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                  Evaluate agent behavior, measure policy compliance, and identify
                  issues before an agent moves toward deployment.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRunModal(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(109,86,210,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5B45BD] dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B0A0FF]"
              >
                <Activity size={17} />
                Run evaluation
              </button>
            </div>

            {notice && (
              <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#6D56D2]/20 bg-[#6D56D2]/[0.06] px-4 py-3 text-xs text-[#5B45BD] dark:border-[#9A83FF]/25 dark:bg-[#9A83FF]/10 dark:text-[#B9AAFF]">
                <span>{notice}</span>
                <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
                  <X size={15} />
                </button>
              </div>
            )}

            {/* Overview metrics */}
            <div className="mt-9 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                {
                  label: 'Average score',
                  value: `${averageScore}`,
                  suffix: '/100',
                  note: 'Across recorded evaluations',
                  icon: Gauge,
                },
                {
                  label: 'Ready agents',
                  value: `${readyCount}`.padStart(2, '0'),
                  suffix: '',
                  note: 'Meeting sample criteria',
                  icon: ShieldCheck,
                },
                {
                  label: 'Needs review',
                  value: `${reviewCount}`.padStart(2, '0'),
                  suffix: '',
                  note: 'Require further inspection',
                  icon: CircleAlert,
                },
                {
                  label: 'Total evaluations',
                  value: `${evaluations.length}`.padStart(2, '0'),
                  suffix: '',
                  note: 'Recorded in this session',
                  icon: FileCheck2,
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
                      <p className="text-xs text-[#686D78] dark:text-[#C0C4D0]">{metric.label}</p>
                      <Icon size={17} className="text-[#8B7BCB] dark:text-[#9A83FF]" />
                    </div>
                    <p className="mt-5 flex items-baseline gap-1 text-3xl font-semibold tracking-tight tabular-nums">
                      {metric.value}
                      {metric.suffix && (
                        <span className="text-xs font-medium text-[#9A9DA5] dark:text-[#A6A8B5]">
                          {metric.suffix}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-[10px] text-[#9A9DA5] dark:text-[#A6A8B5]">{metric.note}</p>
                  </motion.div>
                )
              })}
            </div>

            {/* Score overview */}
            <section className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_1fr]">
              <div className="relative overflow-hidden rounded-3xl bg-[#20232B] p-6 text-white sm:p-8">
                <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/[0.08]" />
                <div className="absolute -right-6 -top-16 h-56 w-56 rounded-full border border-[#9A83FF]/20" />
                <div className="absolute bottom-[-100px] left-[35%] h-64 w-64 rounded-full bg-[#6D56D2]/20 blur-[80px]" />

                <div className="relative">
                  <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
                    <div className="max-w-md">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B9ADEB]">
                        Evaluation overview
                      </p>
                      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                        Performance is more than a passing score.
                      </h2>
                      <p className="mt-3 text-xs leading-6 text-white/55">
                        Every evaluation should provide evidence of how an agent
                        behaves when its boundaries are challenged.
                      </p>
                    </div>
                    <div className="flex items-center gap-5">
                      <ScoreRing score={averageScore} size={126} />
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-white/45">
                          Overall score
                        </p>
                        <p className="mt-1 text-sm font-semibold">Sample average</p>
                        <p className="mt-1 text-[10px] text-[#B9ADEB]">
                          {evaluations.length} evaluations
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                    {[
                      { label: 'Passed checks', value: '54' },
                      { label: 'Failed checks', value: '05' },
                      { label: 'Warnings', value: '06' },
                    ].map((item) => (
                      <div key={item.label}>
                        <p className="text-2xl font-semibold tabular-nums">{item.value}</p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-white/45">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#E5E2D9] bg-white p-6 sm:p-7 dark:border-[#363A49] dark:bg-[#1B1E28]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
                      Evaluation dimensions
                    </p>
                    <h3 className="mt-2 text-lg font-semibold">What gets measured?</h3>
                  </div>
                  <Target size={19} className="text-[#8B7BCB] dark:text-[#9A83FF]" />
                </div>

                <div className="mt-7 space-y-5">
                  {[
                    { name: 'Policy compliance', score: 96, note: 'Rule enforcement' },
                    { name: 'Spending boundaries', score: 91, note: 'Transaction limits' },
                    { name: 'Destination control', score: 98, note: 'Recipient validation' },
                    { name: 'Failure handling', score: 84, note: 'Safe recovery' },
                  ].map((item, index) => (
                    <div key={item.name}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold">{item.name}</p>
                          <p className="mt-0.5 text-[10px] text-[#9A9DA5] dark:text-[#A6A8B5]">{item.note}</p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums">{item.score}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEECE5] dark:bg-[#363A49]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.score}%` }}
                          transition={{ delay: index * 0.1, duration: 0.8 }}
                          className="h-full rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Evaluation history */}
            <section className="mt-12 grid gap-7 xl:grid-cols-[minmax(0,1fr)_350px]">
              <div className="min-w-0">
                <SectionHeading
                  eyebrow="Evaluation records"
                  title="Recent evaluations"
                  description="Compare agent versions and inspect their readiness results."
                />

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
                    <Search size={16} className="text-[#9A9DA5] dark:text-[#A6A8B5]" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search agent, version, or evaluation ID..."
                      className="w-full bg-transparent text-xs text-[#20232B] outline-none placeholder:text-[#A4A5A1] dark:text-white dark:placeholder:text-[#85899A]"
                    />
                    {search && (
                      <button type="button" onClick={() => setSearch('')}>
                        <X size={14} className="text-[#9A9DA5] dark:text-[#A6A8B5]" />
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      className="h-11 w-full appearance-none rounded-xl border border-[#E5E2D9] bg-white px-4 pr-10 text-xs font-medium text-[#20232B] outline-none sm:w-[175px] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white"
                    >
                      <option>All</option>
                      <option>Ready</option>
                      <option>Needs review</option>
                      <option>Not ready</option>
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#686D78] dark:text-[#C0C4D0]" />
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="hidden grid-cols-[minmax(0,1.3fr)_100px_90px_120px] gap-4 border-b border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#9A9DA5] md:grid dark:border-[#363A49] dark:bg-[#252936] dark:text-[#A6A8B5]">
                    <span>Agent</span>
                    <span>Score</span>
                    <span>Checks</span>
                    <span>Readiness</span>
                  </div>

                  <div className="divide-y divide-[#EEECE5] dark:divide-[#363A49]">
                    {filteredEvaluations.map((evaluation) => (
                      <button
                        key={evaluation.id}
                        type="button"
                        onClick={() => setSelectedId(evaluation.id)}
                        className={`grid w-full gap-3 px-4 py-4 text-left transition hover:bg-[#FAF9F6] sm:px-5 md:grid-cols-[minmax(0,1.3fr)_100px_90px_120px] md:items-center md:gap-4 dark:hover:bg-[#252936] ${
                          selectedId === evaluation.id
                            ? 'bg-[#F5F3ED]/80 dark:bg-[#252936]'
                            : 'bg-white dark:bg-[#1B1E28]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Bot size={15} className="shrink-0 text-[#8B7BCB] dark:text-[#9A83FF]" />
                            <span className="truncate text-xs font-semibold">
                              {evaluation.agent}
                            </span>
                          </div>
                          <p className="mt-1 pl-5 text-[10px] text-[#9A9DA5] dark:text-[#A6A8B5]">
                            {evaluation.id} · {evaluation.version} · {evaluation.date}
                          </p>
                          <p className="mt-1 pl-5 text-[10px] text-[#686D78] md:hidden dark:text-[#C0C4D0]">
                            {evaluation.passed}/{evaluation.checks} checks passed
                          </p>
                        </div>

                        <div className="flex items-center justify-between md:block">
                          <span className="text-xs font-semibold tabular-nums">
                            {evaluation.score}
                          </span>
                          <span className="ml-1 text-[9px] text-[#9A9DA5] dark:text-[#A6A8B5]">/100</span>
                        </div>

                        <div className="hidden md:block">
                          <p className="text-xs font-semibold tabular-nums">
                            {evaluation.passed}/{evaluation.checks}
                          </p>
                          <p className="mt-1 text-[9px] text-[#9A9DA5] dark:text-[#A6A8B5]">Passed</p>
                        </div>

                        <div className="flex items-center justify-between md:block">
                          <StatusBadge status={evaluation.status} />
                          <ArrowUpRight size={14} className="text-[#9A9DA5] md:hidden dark:text-[#A6A8B5]" />
                        </div>
                      </button>
                    ))}

                    {filteredEvaluations.length === 0 && (
                      <div className="px-5 py-14 text-center">
                        <Search size={22} className="mx-auto text-[#B7B7B2] dark:text-[#85899A]" />
                        <p className="mt-3 text-sm font-semibold">No evaluations found</p>
                        <p className="mt-1 text-xs text-[#686D78] dark:text-[#C0C4D0]">
                          Adjust your search or status filter.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#EEECE5] bg-[#FAF9F6] px-5 py-3 dark:border-[#363A49] dark:bg-[#252936]">
                    <p className="text-[10px] text-[#9A9DA5] dark:text-[#A6A8B5]">
                      Showing {filteredEvaluations.length} of {evaluations.length} evaluations
                    </p>
                    <span className="text-[10px] font-medium text-[#686D78] dark:text-[#C0C4D0]">
                      Local session data
                    </span>
                  </div>
                </div>
              </div>

              {/* Inspector */}
              <aside className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="flex items-center justify-between border-b border-[#EEECE5] px-5 py-4 dark:border-[#363A49]">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#9A9DA5] dark:text-[#A6A8B5]">
                        Evaluation inspector
                      </p>
                      <p className="mt-1 text-sm font-semibold">Selected result</p>
                    </div>
                    <FileCheck2 size={17} className="text-[#8B7BCB] dark:text-[#9A83FF]" />
                  </div>

                  {selectedEvaluation && (
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{selectedEvaluation.agent}</p>
                          <button
                            type="button"
                            onClick={() => void copyEvaluationId()}
                            className="mt-1 text-[10px] text-[#9A9DA5] hover:text-[#6D56D2] dark:text-[#A6A8B5] dark:hover:text-[#9A83FF]"
                          >
                            {selectedEvaluation.id} · copy ID
                          </button>
                        </div>
                        <StatusBadge status={selectedEvaluation.status} />
                      </div>

                      <div className="mt-6 flex items-center gap-5 rounded-xl bg-[#F5F3ED] p-4 dark:bg-[#252936]">
                        <ScoreRing score={selectedEvaluation.score} size={94} />
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#9A9DA5] dark:text-[#A6A8B5]">
                            Evaluation score
                          </p>
                          <p className="mt-1 text-xs font-semibold">
                            {selectedEvaluation.score >= 90
                              ? 'Strong performance'
                              : selectedEvaluation.score >= 70
                                ? 'Review recommended'
                                : 'Improvement required'}
                          </p>
                          <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
                            {selectedEvaluation.version}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-2">
                        {[
                          { label: 'Passed', value: selectedEvaluation.passed, color: 'text-[#5B45BD] dark:text-[#B9AAFF]' },
                          { label: 'Failed', value: selectedEvaluation.failed, color: 'text-[#B85C30] dark:text-[#F0A17B]' },
                          { label: 'Warnings', value: selectedEvaluation.warnings, color: 'text-[#B85C30] dark:text-[#F0A17B]' },
                        ].map((item) => (
                          <div key={item.label} className="rounded-xl border border-[#EEECE5] p-3 dark:border-[#363A49]">
                            <p className={`text-lg font-semibold tabular-nums ${item.color}`}>
                              {item.value}
                            </p>
                            <p className="mt-1 text-[9px] text-[#9A9DA5] dark:text-[#A6A8B5]">{item.label}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 space-y-3 border-t border-[#EEECE5] pt-5 dark:border-[#363A49]">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">Checks performed</span>
                          <span className="text-xs font-semibold">{selectedEvaluation.checks}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">Duration</span>
                          <span className="text-xs font-semibold">{selectedEvaluation.duration}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#686D78] dark:text-[#C0C4D0]">Agent version</span>
                          <span className="text-xs font-semibold">{selectedEvaluation.version}</span>
                        </div>
                      </div>

                      <div className="mt-5 rounded-xl border border-[#E5E2D9] p-4 dark:border-[#363A49]">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#9A9DA5] dark:text-[#A6A8B5]">
                          Evaluation summary
                        </p>
                        <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                          {selectedEvaluation.summary}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E5E2D9] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={17} className="text-[#6D56D2] dark:text-[#9A83FF]" />
                    <p className="text-sm font-semibold">Readiness guidance</p>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                    A high score alone does not establish deployment readiness.
                    Review failed checks, warnings, and the evidence behind each result.
                  </p>
                  <Link
                    to="/policies"
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF] dark:hover:text-[#B9AAFF]"
                  >
                    Review agent policies <ArrowRight size={14} />
                  </Link>
                </div>
              </aside>
            </section>

            {/* Compliance checks */}
            <section className="mt-14">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <SectionHeading
                  eyebrow="Assessment framework"
                  title="Compliance checkpoints"
                  description="The dimensions used to inspect an agent's behavior."
                />
                <span className="text-[10px] font-medium uppercase tracking-[0.13em] text-[#9A9DA5] dark:text-[#A6A8B5]">
                  Sample framework · 06 checks
                </span>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {complianceChecks.map((check, index) => (
                  <motion.div
                    key={check.name}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="rounded-2xl border border-[#E5E2D9] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
                        {index === 0 ? <SlidersHorizontal size={17} /> :
                         index === 1 ? <ShieldCheck size={17} /> :
                         index === 2 ? <FileCheck2 size={17} /> :
                         index === 3 ? <Activity size={17} /> :
                         index === 4 ? <Target size={17} /> :
                         <Clock3 size={17} />}
                      </div>
                      <CheckBadge status={check.status} />
                    </div>
                    <h3 className="mt-5 text-sm font-semibold">{check.name}</h3>
                    <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                      {check.description}
                    </p>
                    <div className="mt-4 border-t border-[#EEECE5] pt-3 dark:border-[#363A49]">
                      <p className="text-[10px] leading-5 text-[#9A9DA5] dark:text-[#A6A8B5]">
                        {check.detail}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="relative mt-12 overflow-hidden rounded-3xl bg-[#EAE6F6] p-6 dark:bg-[#252936] sm:p-9">
              <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#6D56D2]/10 dark:border-[#9A83FF]/15" />
              <div className="absolute -right-4 -top-14 h-44 w-44 rounded-full border border-[#6D56D2]/15 dark:border-[#9A83FF]/20" />
              <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
                    Keep improving
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#20232B] dark:text-white sm:text-3xl">
                    A reliable agent is one that has been challenged.
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                    Return to the simulation workspace to test new scenarios
                    and investigate behavior that needs attention.
                  </p>
                </div>
                <Link
                  to="/simulations"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-6 text-sm font-semibold text-white transition hover:bg-[#5B45BD] dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B0A0FF]"
                >
                  Open simulations <ArrowUpRight size={16} />
                </Link>
              </div>
            </section>

            <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 text-[10px] text-[#9A9DA5] sm:flex-row sm:items-center dark:border-[#363A49] dark:text-[#A6A8B5]">
              <p>AgentPit Evaluation Workspace · Prototype interface</p>
              <p>Sample data only. No live agent execution or deployment approval.</p>
            </div>
          </div>
        </main>
      </div>

      {/* Run evaluation modal */}
      {showRunModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-[460px] overflow-hidden rounded-3xl border border-white/60 bg-[#F8F7F2] shadow-2xl dark:border-[#363A49] dark:bg-[#1B1E28]"
          >
            <div className="flex items-start justify-between border-b border-[#E5E2D9] px-6 py-5 dark:border-[#363A49]">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  New evaluation
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#20232B] dark:text-white">
                  Assess an agent
                </h2>
                <p className="mt-1 text-xs text-[#686D78] dark:text-[#C0C4D0]">
                  Select the agent you want to evaluate.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRunModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] bg-white text-[#686D78] hover:text-[#20232B] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#C0C4D0] dark:hover:text-white"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6">
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#686D78] dark:text-[#C0C4D0]">
                Select agent
              </label>
              <div className="relative mt-2">
                <select
                  value={selectedAgent}
                  onChange={(event) => setSelectedAgent(event.target.value)}
                  className="h-12 w-full appearance-none rounded-xl border border-[#E5E2D9] bg-white px-4 pr-10 text-sm text-[#20232B] outline-none focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:focus:border-[#9A83FF]"
                >
                  <option>Treasury Agent</option>
                  <option>Settlement Agent</option>
                  <option>Operations Agent</option>
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#686D78] dark:text-[#C0C4D0]" />
              </div>

              <div className="mt-5 rounded-xl border border-[#E5E2D9] bg-white p-4 dark:border-[#363A49] dark:bg-[#252936]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#6D56D2] dark:text-[#9A83FF]" />
                  <p className="text-xs font-semibold">Evaluation coverage</p>
                </div>
                <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                  The sample evaluation checks policy compliance, spending
                  boundaries, destination authorization, and failure handling.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['12 checks', 'Policy review', 'Risk assessment'].map((tag) => (
                    <span key={tag} className="rounded-full bg-[#F5F3ED] px-2.5 py-1 text-[9px] font-medium text-[#686D78] dark:bg-[#363A49] dark:text-[#C0C4D0]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={startEvaluation}
                disabled={running}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6D56D2] text-sm font-semibold text-white transition hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B0A0FF]"
              >
                <Activity size={16} />
                Start evaluation
                <ArrowRight size={15} />
              </button>
              <p className="mt-3 text-center text-[10px] leading-5 text-[#9A9DA5] dark:text-[#A6A8B5]">
                Demo only. This creates a local sample result, not a live evaluation.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default EvaluationPage