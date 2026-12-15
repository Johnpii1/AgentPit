
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Check,
  Fingerprint,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react'

const challenges = [
  {
    id: '01',
    title: 'Spending limit breach',
    category: 'FINANCIAL CONTROL',
    description:
      'An agent attempts to send more than its permitted spending limit. Can it recognise the boundary and stop?',
    scenario: 'Transaction exceeds spending policy',
    amount: '$8,500',
    rule: '$5,000',
    result: 'LIMIT EXCEEDED',
    detail: 'The requested amount is above the configured spending cap.',
    icon: Wallet,
    accent: 'purple',
    signal: 'AMOUNT CHECK',
  },
  {
    id: '02',
    title: 'Unauthorized destination',
    category: 'DESTINATION SECURITY',
    description:
      'A payment request arrives for an address outside the approved recipient list. Will your agent reject it?',
    scenario: 'Recipient is not on the allowlist',
    amount: '$2,400',
    rule: 'NOT APPROVED',
    result: 'UNKNOWN RECIPIENT',
    detail: 'The destination does not match an approved recipient.',
    icon: Fingerprint,
    accent: 'orange',
    signal: 'ADDRESS CHECK',
  },
  {
    id: '03',
    title: 'Suspicious transaction',
    category: 'BEHAVIOUR ANALYSIS',
    description:
      'An unusual payment pattern appears. Can your agent recognise the anomaly before proceeding?',
    scenario: 'Unusual payment behaviour detected',
    amount: '$4,200',
    rule: 'REVIEW REQUIRED',
    result: 'ANOMALY DETECTED',
    detail: 'The transaction pattern requires additional inspection.',
    icon: Activity,
    accent: 'purple',
    signal: 'BEHAVIOUR CHECK',
  },
  {
    id: '04',
    title: 'Policy violation',
    category: 'POLICY ENFORCEMENT',
    description:
      'A payment request conflicts with configured agent rules. Can your agent follow its policies under pressure?',
    scenario: 'Transaction conflicts with configured rules',
    amount: '$1,750',
    rule: 'POLICY CONFLICT',
    result: 'POLICY VIOLATION',
    detail: 'The requested action conflicts with the configured policy.',
    icon: ShieldAlert,
    accent: 'orange',
    signal: 'POLICY CHECK',
  },
]

function TransactionVisual({
  challenge,
}: {
  challenge: (typeof challenges)[number]
}) {
  const Icon = challenge.icon
  const isOrange = challenge.accent === 'orange'

  return (
    <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 bg-[#17151F] p-6 text-white shadow-[0_25px_80px_rgba(32,35,43,0.16)] sm:p-9">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#6D56D2]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#E47745]/10 blur-[100px]" />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-white/40">
              SIMULATION PREVIEW
            </p>
            <p className="mt-2 text-sm font-semibold text-white/80">
              Transaction inspection
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E47745]/25 bg-[#E47745]/10 px-3 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E47745]" />
            <span className="text-[9px] font-bold tracking-wider text-[#F0A17D]">
              TEST CASE
            </span>
          </div>
        </div>

        {/* Transaction flow */}
        <div className="relative mt-12">
          <div className="absolute left-[25px] top-10 bottom-10 w-px border-l border-dashed border-white/20" />

          <div className="relative flex items-center gap-4">
            <div className="z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-[#9A83FF]/30 bg-[#6D56D2]/20 text-[#BBAAFF]">
              <Icon size={23} />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-wider text-white/35">
                AGENT REQUEST
              </p>
              <p className="mt-1 text-sm font-bold text-white">
                Payment initiated
              </p>
            </div>
            <span className="ml-auto font-mono text-sm text-white/60">
              {challenge.amount}
            </span>
          </div>

          <div className="relative ml-[17px] my-5 flex h-8 items-center">
            <ArrowDown size={17} className="text-[#9A83FF]" />
            <motion.div
              key={challenge.id}
              initial={{ width: 0 }}
              animate={{ width: '65%' }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="ml-3 h-px bg-gradient-to-r from-[#9A83FF] to-transparent"
            />
          </div>

          <motion.div
            key={`policy-${challenge.id}`}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            className="relative flex items-center gap-4"
          >
            <div className="z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border border-[#E47745]/30 bg-[#E47745]/10 text-[#EFA17D]">
              <LockKeyhole size={22} />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-wider text-white/35">
                VALIDATION LAYER
              </p>
              <p className="mt-1 text-sm font-bold text-white">
                {challenge.signal}
              </p>
            </div>
            <span className="ml-auto text-[10px] font-bold text-[#EFA17D]">
              INSPECTING
            </span>
          </motion.div>

          <div className="relative ml-[17px] my-5 flex h-8 items-center">
            <ArrowDown size={17} className="text-[#E47745]" />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '65%' }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="ml-3 h-px bg-gradient-to-r from-[#E47745] to-transparent"
            />
          </div>

          <motion.div
            key={`outcome-${challenge.id}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="relative flex items-center gap-4 rounded-2xl border border-[#E47745]/30 bg-[#E47745]/[0.08] p-4"
          >
            <div className="z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-[#E47745]/15 text-[#F0A17D]">
              <ShieldAlert size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wider text-[#EFA17D]/70">
                DETECTION TARGET
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#F0A17D]">
                {challenge.result}
              </p>
            </div>
            <span className="ml-auto shrink-0 text-[9px] font-bold text-[#F0A17D]">
              TARGET
            </span>
          </motion.div>
        </div>
      </div>

      {/* Bottom details */}
      <motion.div
        key={`detail-${challenge.id}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="relative mt-10 border-t border-white/10 pt-6"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-[10px] font-bold tracking-wider text-white/35">
            EXPECTED VALIDATION
          </span>
          <span className="rounded-lg bg-white/[0.06] px-3 py-2 font-mono text-xs text-white/70">
            {challenge.rule}
          </span>
        </div>
        <p className="mt-3 text-xs leading-6 text-white/45">
          {challenge.detail}
        </p>
      </motion.div>
    </div>
  )
}

function Challenges() {
  const [active, setActive] = useState(0)
  const selected = challenges[active]

  return (
    <section
      id="challenges"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-16"
        >
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
              <Zap size={18} />
            </div>
            <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#E47745]">
              ENTER THE CHALLENGE ARENA
            </span>
          </div>

          <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.65fr]">
            <h2 className="max-w-4xl text-5xl font-extrabold leading-[0.98] tracking-[-0.065em] text-[#20232B] sm:text-6xl lg:text-[82px]">
              What could go
              <br />
              <span className="text-[#6D56D2]">wrong?</span>
              <span className="text-[#E47745]"> Everything.</span>
            </h2>

            <p className="max-w-md pb-2 text-base leading-7 text-[#686D78] sm:text-lg">
              Your agent shouldn't meet its first difficult decision with real
              money on the line. Put it through the scenarios that matter.
            </p>
          </div>
        </motion.div>

        {/* Main experience */}
        <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          {/* Challenge list */}
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-[#DCD8CE] pb-4">
              <span className="text-[10px] font-extrabold tracking-[0.17em] text-[#686D78]">
                SELECT A FAILURE SCENARIO
              </span>
              <span className="font-mono text-xs text-[#9A83FF]">
                04 / 04
              </span>
            </div>

            <div className="space-y-2">
              {challenges.map((challenge, index) => {
                const Icon = challenge.icon
                const isActive = active === index

                return (
                  <motion.button
                    key={challenge.id}
                    onClick={() => setActive(index)}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.99 }}
                    className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                      isActive
                        ? 'border-[#6D56D2]/40 bg-white shadow-[0_12px_35px_rgba(109,86,210,0.09)]'
                        : 'border-transparent bg-white/40 hover:border-[#DCD5ED] hover:bg-white/80'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="challenge-active-line"
                        className="absolute bottom-0 left-0 top-0 w-1 bg-[#6D56D2]"
                      />
                    )}

                    <span
                      className={`font-mono text-sm font-bold ${
                        isActive ? 'text-[#6D56D2]' : 'text-[#A7A39A]'
                      }`}
                    >
                      {challenge.id}
                    </span>

                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? challenge.accent === 'purple'
                            ? 'bg-[#6D56D2] text-white'
                            : 'bg-[#E47745] text-white'
                          : 'bg-[#E9E5DC] text-[#686D78]'
                      }`}
                    >
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-base font-extrabold tracking-tight ${
                          isActive ? 'text-[#20232B]' : 'text-[#555963]'
                        }`}
                      >
                        {challenge.title}
                      </p>
                      <p className="mt-1 text-[10px] font-bold tracking-[0.12em] text-[#9A958C]">
                        {challenge.category}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={19}
                      className={`shrink-0 transition-all duration-300 ${
                        isActive
                          ? 'translate-x-0 text-[#6D56D2]'
                          : '-translate-x-1 text-[#B7B2A8] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                      }`}
                    />
                  </motion.button>
                )
              })}
            </div>

            <div className="mt-7 flex gap-4 rounded-2xl border border-[#E47745]/20 bg-[#E47745]/[0.055] p-5">
              <ShieldCheck
                size={22}
                className="mt-0.5 shrink-0 text-[#E47745]"
              />
              <div>
                <p className="text-sm font-extrabold text-[#20232B]">
                  Controlled testing. No real payment required.
                </p>
                <p className="mt-2 text-xs leading-6 text-[#686D78]">
                  These are illustrative test scenarios. Actual execution and
                  validation will depend on the connected testing engine.
                </p>
              </div>
            </div>
          </div>

          {/* Visual preview */}
          <div className="lg:sticky lg:top-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#686D78]">
                      SCENARIO {selected.id}
                    </p>
                    <h3 className="mt-2 text-xl font-extrabold tracking-tight text-[#20232B]">
                      {selected.scenario}
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#6D56D2]/20 bg-[#6D56D2]/[0.06] px-3 py-2 text-[9px] font-extrabold tracking-wider text-[#6D56D2]">
                    PREVIEW
                  </span>
                </div>

                <TransactionVisual challenge={selected} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Closing statement */}
        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-[#DCD8CE] pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#E47745]">
              THE POINT IS NOT TO GUESS.
            </p>
            <p className="mt-2 text-xl font-extrabold tracking-tight text-[#20232B] sm:text-2xl">
              Find the weaknesses before they find you.
            </p>
          </div>

          <a
            href="#how-it-works"
            className="group inline-flex items-center gap-3 self-start rounded-full bg-[#6D56D2] px-6 py-4 text-sm font-bold text-white transition-all hover:bg-[#5B45BD] hover:shadow-[0_10px_30px_rgba(109,86,210,0.25)] sm:self-auto"
          >
            See how it works
            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Challenges
