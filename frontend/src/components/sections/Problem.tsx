import { motion } from 'motion/react'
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
      'Agents can execute actions through connected tools without always having the right boundaries in place.',
  },
  {
    icon: LockKeyhole,
    number: '02',
    title: 'No reliable guardrails',
    description:
      'Without enforceable policies, it becomes difficult to control what an agent can access, change, or execute.',
  },
  {
    icon: Workflow,
    number: '03',
    title: 'Limited visibility',
    description:
      'When an agent makes a decision, understanding what happened and why can be difficult.',
  },
]

function AgentVisual() {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#DDDAD1] bg-white p-5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:p-7">
      <div className="flex items-center justify-between border-b border-[#EEECE6] pb-4 dark:border-[#363A49]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/10 dark:text-[#9A83FF]">
            <Bot size={16} />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#20232B] dark:text-white">
              Autonomous agent
            </p>
            <p className="text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
              Execution environment
            </p>
          </div>
        </div>

        <span className="flex items-center gap-1.5 rounded-full bg-[#E47745]/10 px-2.5 py-1 text-[9px] font-semibold text-[#E47745]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E47745]" />
          Unrestricted
        </span>
      </div>

      <div className="py-7">
        <div className="mx-auto flex max-w-[260px] flex-col items-center">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#6D56D2]/20 bg-[#6D56D2]/10 text-[#6D56D2] dark:border-[#9A83FF]/20 dark:bg-[#9A83FF]/10 dark:text-[#9A83FF]"
          >
            <Bot size={30} />
          </motion.div>

          <p className="mt-3 text-sm font-semibold text-[#20232B] dark:text-white">
            AI agent
          </p>
          <p className="mt-1 text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
            Can initiate actions
          </p>

          <div className="my-4 flex flex-col items-center">
            <div className="h-7 w-px border-l border-dashed border-[#E47745]/60" />
            <ArrowDown size={15} className="text-[#E47745]" />
          </div>

          <div className="w-full rounded-xl border border-[#E47745]/25 bg-[#E47745]/[0.06] p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-[#E47745]" />
              <p className="text-xs font-semibold text-[#E47745]">
                Action without verification
              </p>
            </div>

            <div className="mt-3 space-y-2">
              {['Access external tools', 'Modify connected resources', 'Execute transactions'].map(
                (item) => (
                  <div key={item} className="flex items-center gap-2">
                    <X size={12} className="shrink-0 text-[#E47745]" />
                    <span className="text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
                      {item}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#EEECE6] pt-4 dark:border-[#363A49]">
        <span className="text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
          Current architecture
        </span>
        <span className="text-[10px] font-semibold text-[#E47745]">
          Missing control layer
        </span>
      </div>
    </div>
  )
}

function ProblemSolutionVisual() {
  return (
    <div className="relative overflow-hidden rounded-[26px] bg-[#20232B] p-5 text-white sm:p-7">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#6D56D2]/20 blur-[90px]" />

      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            The AgentPit approach
          </p>
          <h3 className="mt-2 text-lg font-semibold tracking-tight">
            Add control before execution.
          </h3>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#9A83FF]/20 bg-[#9A83FF]/10 text-[#9A83FF]">
          <ShieldCheck size={18} />
        </div>
      </div>

      <div className="relative z-10 space-y-3 py-7">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.07] text-white">
            <Bot size={17} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold">Agent request</p>
            <p className="mt-0.5 text-[10px] text-white/40">
              An action is proposed
            </p>
          </div>
          <span className="text-[9px] text-white/40">01</span>
        </div>

        <div className="flex justify-center">
          <ArrowDown size={16} className="text-[#9A83FF]" />
        </div>

        <div className="rounded-xl border border-[#9A83FF]/30 bg-[#9A83FF]/[0.09] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#9A83FF]/15 text-[#B9AAFF]">
              <ShieldCheck size={17} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">
                AgentPit control layer
              </p>
              <p className="mt-0.5 text-[10px] text-white/45">
                Evaluate policies and permissions
              </p>
            </div>
            <span className="rounded-full bg-[#9A83FF]/15 px-2 py-1 text-[9px] font-medium text-[#B9AAFF]">
              02
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/10 bg-black/10 p-2.5">
              <Check size={13} className="text-[#9A83FF]" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">
                Policy checks
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/10 p-2.5">
              <Terminal size={13} className="text-[#E47745]" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">
                Action evaluation
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <ArrowDown size={16} className="text-[#9A83FF]" />
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E47745]/10 text-[#E47745]">
            <Zap size={17} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold">Controlled outcome</p>
            <p className="mt-0.5 text-[10px] text-white/40">
              Approved actions proceed
            </p>
          </div>
          <span className="text-[9px] text-white/40">03</span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-[10px] text-white/40">
          Policy-first execution
        </span>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#B9AAFF]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
          Control layer active
        </span>
      </div>
    </div>
  )
}

function RiskCard({
  icon: Icon,
  number,
  title,
  description,
}: {
  icon: typeof ShieldAlert
  number: string
  title: string
  description: string
}) {
  return (
    <div className="group border-t border-[#DDDAD1] pt-5 dark:border-[#363A49]">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDDAD1] bg-white text-[#E47745] transition-all group-hover:border-[#E47745]/30 group-hover:bg-[#E47745]/5 dark:border-[#363A49] dark:bg-[#1B1E28]">
          <Icon size={18} />
        </div>
        <span className="font-mono text-[10px] text-[#A0A09A] dark:text-[#85899A]">
          {number}
        </span>
      </div>

      <h3 className="mt-5 text-base font-semibold tracking-tight text-[#20232B] dark:text-white">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
        {description}
      </p>
    </div>
  )
}

export default function Problem() {
  return (
    <section
      id="problem"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="pointer-events-none absolute -right-40 top-24 h-[400px] w-[400px] rounded-full bg-[#E47745]/[0.05] blur-[120px] dark:bg-[#E47745]/[0.07]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.7fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDDAD1] bg-white/70 px-3 py-1.5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <AlertTriangle
                size={13}
                className="text-[#E47745]"
              />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#686D78] dark:text-[#C0C4D0]">
                The problem
              </span>
            </div>

            <h2 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              AI agents are getting
              <br />
              more powerful.
              <br />
              <span className="text-[#6D56D2] dark:text-[#9A83FF]">
                But who controls them?
              </span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="max-w-lg text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] lg:pb-2"
          >
            Autonomous agents can interact with tools, access resources, and
            perform actions on behalf of users. But giving an agent the ability
            to act is not the same as knowing it will act within the right
            boundaries.
          </motion.p>
        </div>

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-2 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <AgentVisual />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <ProblemSolutionVisual />
          </motion.div>
        </div>

        <div className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                The missing layer
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#20232B] dark:text-white sm:text-3xl">
                Capability without control creates risk.
              </h3>
            </div>

            <p className="max-w-sm text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
              Three challenges stand between powerful autonomous agents and
              trustworthy execution.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 sm:gap-10">
            {risks.map((risk, index) => (
              <motion.div
                key={risk.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <RiskCard {...risk} />
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mt-16 flex flex-col gap-4 border-t border-[#DDDAD1] pt-7 dark:border-[#363A49] sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-semibold text-[#20232B] dark:text-white">
              Agents need more than intelligence.
            </p>
            <p className="mt-1 text-xs text-[#686D78] dark:text-[#C0C4D0]">
              They need boundaries, evaluation, and accountability.
            </p>
          </div>

          <a
            href="#how-it-works"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-[#6D56D2] transition-colors hover:text-[#5B45BD] dark:text-[#9A83FF] dark:hover:text-white"
          >
            See how AgentPit works
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}