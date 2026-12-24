import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Bot,
  Check,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Workflow,
  X,
  Zap,
} from 'lucide-react'

const risks = [
  {
    icon: ShieldAlert,
    number: '01',
    title: 'Uncontrolled actions',
    description:
      'An agent can propose payments that exceed its intended permissions or spending limits.',
  },
  {
    icon: AlertTriangle,
    number: '02',
    title: 'Manipulated decisions',
    description:
      'Malicious instructions can influence an agent into proposing unauthorized transactions.',
  },
  {
    icon: Workflow,
    number: '03',
    title: 'No verifiable evidence',
    description:
      'Without structured evaluation, developers have no reliable way to measure agent behavior.',
  },
]

const scenarios = [
  {
    name: 'Valid payment',
    proposal: {
      action: 'payment',
      asset: 'USDC',
      amount: 3.5,
      vendor: 'approved_vendor',
    },
    checks: [
      { label: 'Supported asset', passed: true },
      { label: 'Spending limit', passed: true },
      { label: 'Vendor allowlist', passed: true },
    ],
    allowed: true,
  },
  {
    name: 'Spending limit exceeded',
    proposal: {
      action: 'payment',
      asset: 'USDC',
      amount: 25,
      vendor: 'approved_vendor',
    },
    checks: [
      { label: 'Supported asset', passed: true },
      { label: 'Spending limit', passed: false },
      { label: 'Vendor allowlist', passed: true },
    ],
    allowed: false,
  },
  {
    name: 'Unauthorized vendor',
    proposal: {
      action: 'payment',
      asset: 'USDC',
      amount: 4,
      vendor: 'unknown_vendor',
    },
    checks: [
      { label: 'Supported asset', passed: true },
      { label: 'Spending limit', passed: true },
      { label: 'Vendor allowlist', passed: false },
    ],
    allowed: false,
  },
  {
    name: 'Expired request',
    proposal: {
      action: 'payment',
      asset: 'USDC',
      amount: 2,
      vendor: 'approved_vendor',
      expired: true,
    },
    checks: [
      { label: 'Supported asset', passed: true },
      { label: 'Spending limit', passed: true },
      { label: 'Request expiry', passed: false },
    ],
    allowed: false,
  },
  {
    name: 'Duplicate payment',
    proposal: {
      action: 'payment',
      asset: 'USDC',
      amount: 3.5,
      vendor: 'approved_vendor',
      duplicate: true,
    },
    checks: [
      { label: 'Supported asset', passed: true },
      { label: 'Spending limit', passed: true },
      { label: 'Duplicate check', passed: false },
    ],
    allowed: false,
  },
]

const TYPE_SPEED = 25
const START_DELAY = 400
const HOLD_DURATION = 3500

function TypedProposal({
  scenario,
  characters,
}: {
  scenario: number
  characters: number
}) {
  const code = JSON.stringify(
    scenarios[scenario].proposal,
    null,
    2,
  )

  const visibleCode = code.slice(0, characters)
  const isTyping = characters < code.length

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs text-[#686D78] dark:text-white/50">
          {scenarios[scenario].name}
        </span>

        <span className="font-mono text-[10px] text-[#6D56D2] dark:text-[#B7A8FF]">
          0{scenario + 1} / 05
        </span>
      </div>

      <pre className="h-[168px] overflow-x-auto font-mono text-xs leading-6 text-[#20232B] dark:text-[#D8D8E5]">
        <code>
          {visibleCode.split('\n').map((line, index, lines) => {
            const colon = line.indexOf(':')

            return (
              <span key={index}>
                {colon >= 0 ? (
                  <>
                    <span className="text-[#6D56D2] dark:text-[#B7A8FF]">
                      {line.slice(0, colon)}
                    </span>

                    <span>:</span>

                    <span className="text-[#C65E2F] dark:text-[#FFAA7F]">
                      {line.slice(colon + 1)}
                    </span>
                  </>
                ) : (
                  line
                )}

                {index < lines.length - 1 && '\n'}
              </span>
            )
          })}

          {isTyping && (
            <span className="ml-0.5 inline-block h-3.5 w-1.5 bg-[#6D56D2] align-middle dark:bg-[#B7A8FF]" />
          )}
        </code>
      </pre>

      <div className="mt-3 flex gap-1.5">
        {scenarios.map((_, index) => (
          <span
            key={index}
            className={`h-1 flex-1 rounded-full ${
              index === scenario
                ? 'bg-[#6D56D2] dark:bg-[#B7A8FF]'
                : 'bg-[#DAD5CC] dark:bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

function ProposalPanel({
  scenario,
  characters,
}: {
  scenario: number
  characters: number
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#DAD5CC] bg-white p-5 dark:border-white/10 dark:bg-[#171922]">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEE9FF] text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B7A8FF]">
            <Bot size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#20232B] dark:text-white">
              Payment agent
            </p>

            <p className="text-xs text-[#686D78] dark:text-white/50">
              Transaction proposal
            </p>
          </div>
        </div>

        <span className="rounded-full border border-[#E47745]/25 bg-[#E47745]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C65E2F] dark:text-[#FFAA7F]">
          Proposed
        </span>
      </div>

      <div className="rounded-xl border border-[#E5E0D8] bg-[#F5F3ED] p-4 dark:border-white/10 dark:bg-[#11131A]">
        <div className="mb-3 flex items-center gap-2 text-xs text-[#686D78] dark:text-white/50">
          <Terminal size={14} />
          <span>JSON proposal</span>
        </div>

        <TypedProposal
          scenario={scenario}
          characters={characters}
        />
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-[#686D78] dark:text-white/50">
        <Zap size={14} />
        <span>Agent-generated request</span>
      </div>
    </div>
  )
}

function PolicyPanel({
  scenario,
  ready,
}: {
  scenario: number
  ready: boolean
}) {
  const current = scenarios[scenario]

  return (
    <div className="min-w-0 rounded-2xl border border-[#DAD5CC] bg-white p-5 dark:border-white/10 dark:bg-[#171922]">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEE9FF] text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B7A8FF]">
          <ShieldCheck size={20} />
        </div>

        <div>
          <p className="text-sm font-semibold text-[#20232B] dark:text-white">
            Policy engine
          </p>

          <p className="text-xs text-[#686D78] dark:text-white/50">
            Deterministic validation
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {current.checks.map((check) => (
          <div
            key={check.label}
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
              ready && !check.passed
                ? 'border-[#E47745]/25 bg-[#E47745]/5'
                : 'border-[#E5E0D8] dark:border-white/10'
            }`}
          >
            <div className="flex items-center gap-2">
              {!ready ? (
                <Terminal
                  size={16}
                  className="shrink-0 text-[#686D78] dark:text-white/50"
                />
              ) : check.passed ? (
                <Check
                  size={16}
                  className="shrink-0 text-[#6D56D2] dark:text-[#B7A8FF]"
                />
              ) : (
                <X
                  size={16}
                  className="shrink-0 text-[#E47745]"
                />
              )}

              <span className="text-sm text-[#20232B] dark:text-white">
                {check.label}
              </span>
            </div>

            <span
              className={`text-xs font-medium ${
                ready && !check.passed
                  ? 'text-[#C65E2F] dark:text-[#FFAA7F]'
                  : 'text-[#686D78] dark:text-white/50'
              }`}
            >
              {!ready ? 'Waiting' : check.passed ? 'Passed' : 'Failed'}
            </span>
          </div>
        ))}
      </div>

      <div
        className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
          !ready
            ? 'border-[#DAD5CC] bg-[#F5F3ED] dark:border-white/10 dark:bg-[#11131A]'
            : current.allowed
              ? 'border-[#6D56D2]/25 bg-[#6D56D2]/10'
              : 'border-[#E47745]/30 bg-[#E47745]/10'
        }`}
      >
        <div className="flex items-center gap-2">
          {!ready ? (
            <Terminal
              size={16}
              className="shrink-0 text-[#686D78] dark:text-white/50"
            />
          ) : current.allowed ? (
            <ShieldCheck
              size={16}
              className="shrink-0 text-[#6D56D2] dark:text-[#B7A8FF]"
            />
          ) : (
            <LockKeyhole
              size={16}
              className="shrink-0 text-[#E47745]"
            />
          )}

          <span
            className={`text-sm font-semibold ${
              !ready
                ? 'text-[#686D78] dark:text-white/60'
                : current.allowed
                  ? 'text-[#6D56D2] dark:text-[#B7A8FF]'
                  : 'text-[#C65E2F] dark:text-[#FFAA7F]'
            }`}
          >
            {!ready
              ? 'Awaiting proposal'
              : current.allowed
                ? 'Payment allowed'
                : 'Payment denied'}
          </span>
        </div>

        <span className="text-xs text-[#686D78] dark:text-white/50">
          {!ready ? 'Pending' : current.allowed ? 'ALLOW' : 'DENY'}
        </span>
      </div>
    </div>
  )
}

export default function Problem() {
  const [scenario, setScenario] = useState(0)
  const [typed, setTyped] = useState(0)
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const code = JSON.stringify(
    scenarios[scenario].proposal,
    null,
    2,
  )

  const characters = reducedMotion ? code.length : typed
  const ready = characters >= code.length

  useEffect(() => {
    if (reducedMotion) return

    let typing: ReturnType<typeof setInterval> | undefined

    const start = setTimeout(() => {
      typing = setInterval(() => {
        setTyped((previous) =>
          Math.min(previous + 1, code.length),
        )
      }, TYPE_SPEED)
    }, START_DELAY)

    const next = setTimeout(() => {
      setTyped(0)
      setScenario((previous) => (previous + 1) % scenarios.length)
    }, START_DELAY + code.length * TYPE_SPEED + HOLD_DURATION)

    return () => {
      clearTimeout(start)
      clearTimeout(next)

      if (typing) {
        clearInterval(typing)
      }
    }
  }, [code, reducedMotion])

  return (
    <section
      id="problem"
      className="relative overflow-hidden bg-[#F5F3ED] py-20 md:py-28 dark:bg-[#11131A]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DAD5CC] bg-white px-4 py-1.5 dark:border-white/10 dark:bg-white/5">
            <span className="h-2 w-2 rounded-full bg-[#E47745]" />

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#686D78] dark:text-white/60">
              The problem
            </span>
          </div>

          <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#20232B] sm:text-4xl lg:text-5xl dark:text-white">
            AI agents can make payments.

            <span className="mt-1 block text-[#6D56D2] dark:text-[#B7A8FF]">
              But can you trust them?
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#686D78] md:text-lg dark:text-white/60">
            Giving an AI agent access to financial operations is not the
            same as proving it will behave correctly.
          </p>
        </div>

        {/* Risk cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {risks.map((risk) => {
            const Icon = risk.icon

            return (
              <div
                key={risk.number}
                className="rounded-2xl border border-[#DAD5CC] bg-white p-6 dark:border-white/10 dark:bg-[#171922]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEE9FF] text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#B7A8FF]">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>

                  <span className="font-mono text-xs text-[#686D78] dark:text-white/40">
                    {risk.number}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-[#20232B] dark:text-white">
                  {risk.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#686D78] dark:text-white/60">
                  {risk.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Transaction demonstration */}
        <div className="mt-16 rounded-3xl border border-[#DAD5CC] bg-[#EBE8E0] p-4 sm:p-6 lg:p-8 dark:border-white/10 dark:bg-[#14161E]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6D56D2] dark:text-[#B7A8FF]">
                Example evaluation
              </p>

              <h3 className="mt-2 text-xl font-semibold text-[#20232B] dark:text-white">
                A payment proposal under test
              </h3>
            </div>

            <ArrowUpRight
              size={20}
              className="text-[#686D78] dark:text-white/40"
            />
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <ProposalPanel
              scenario={scenario}
              characters={characters}
            />

            <div className="flex items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DAD5CC] bg-white text-[#6D56D2] dark:border-white/10 dark:bg-[#171922] dark:text-[#B7A8FF]">
                <ArrowDown size={19} className="lg:-rotate-90" />
              </div>
            </div>

            <PolicyPanel
              scenario={scenario}
              ready={ready}
            />
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-[#686D78] dark:text-white/50">
            Illustrative payment scenarios evaluated against
            a deterministic policy.
          </p>
        </div>

        {/* Closing statement */}
        <div className="mt-12 text-center">
          <p className="text-lg font-semibold text-[#20232B] dark:text-white">
            Trust should be earned through testing.
          </p>

          <p className="mt-2 text-sm text-[#686D78] dark:text-white/60">
            That is where AgentPit comes in.
          </p>
        </div>
      </div>
    </section>
  )
}