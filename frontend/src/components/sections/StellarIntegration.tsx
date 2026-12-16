
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Activity,
  LockKeyhole,
  Network,
  CircleDot,
  Fingerprint,
} from 'lucide-react'
import stellarlogo from '../../assets/images/stellar1.png'

const transactionSteps = [
  {
    number: '01',
    label: 'Agent initiates',
    detail: 'A payment request enters the testing environment.',
    status: 'REQUEST',
    icon: Zap,
  },
  {
    number: '02',
    label: 'AgentPit evaluates',
    detail: 'Permissions, limits and policies are inspected.',
    status: 'POLICY CHECK',
    icon: ShieldCheck,
  },
  {
    number: '03',
    label: 'Stellar connection',
    detail: 'The payment workflow is prepared for network interaction.',
    status: 'NETWORK LAYER',
    icon: Network,
  },
]

const capabilities = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Controlled execution',
    description:
      'Evaluate agent behaviour against defined payment rules before execution.',
    color: '#9A83FF',
  },
  {
    number: '02',
    icon: Activity,
    title: 'Transparent decisions',
    description:
      'Inspect what an agent intends to do and understand the decisions behind it.',
    color: '#E47745',
  },
  {
    number: '03',
    icon: Zap,
    title: 'Payment-ready workflows',
    description:
      'Explore autonomous payment experiences designed around Stellar infrastructure.',
    color: '#9A83FF',
  },
]

function NetworkOrb() {
  return (
    <div className="relative flex h-[230px] w-full items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
        className="absolute h-[205px] w-[205px] rounded-full border border-white/[0.12]"
      >
        <span className="absolute left-1/2 top-[-4px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#9A83FF] shadow-[0_0_18px_#9A83FF]" />
        <span className="absolute bottom-7 left-2 h-1.5 w-1.5 rounded-full bg-[#E47745]" />
      </motion.div>

      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
        className="absolute h-[155px] w-[155px] rounded-full border border-dashed border-white/[0.16]"
      >
        <span className="absolute right-3 top-5 h-2 w-2 rounded-full bg-[#E47745] shadow-[0_0_16px_#E47745]" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -7, 0], scale: [1, 1.025, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex items-center justify-center shadow-[0_20px_70px_rgba(0,0,0,0.2)] backdrop-blur-xl"
      >
        <img
          src={stellarlogo}
          alt="Stellar"
          className="h-[68px] w-[68px] object-contain"
        />
      </motion.div>

      <div className="absolute left-[7%] top-[28%] flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-md">
        <CircleDot size={11} className="text-[#9A83FF]" />
        <span className="text-[8px] font-semibold tracking-wider text-white/60">
          NETWORK
        </span>
      </div>

      <div className="absolute bottom-[17%] right-[5%] flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 backdrop-blur-md">
        <Fingerprint size={11} className="text-[#E47745]" />
        <span className="text-[8px] font-semibold tracking-wider text-white/60">
          TRUST LAYER
        </span>
      </div>
    </div>
  )
}

function PipelineStep({
  step,
  index,
}: {
  step: (typeof transactionSteps)[number]
  index: number
}) {
  const Icon = step.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
      className="relative grid grid-cols-[42px_1fr] gap-4"
    >
      <div className="relative z-10 flex h-[42px] w-[42px] items-center justify-center rounded-2xl border border-[#9A83FF]/25 bg-[#6D56D2]/15 text-[#B7A8FF]">
        <Icon size={17} />
      </div>

      <div className="min-w-0 border-b border-white/[0.08] pb-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-white">
            {step.label}
          </h4>
          <span className="text-[8px] font-bold tracking-[0.14em] text-[#B7A8FF]">
            {step.status}
          </span>
        </div>
        <p className="max-w-sm text-[11px] leading-5 text-white/40">
          {step.detail}
        </p>
      </div>
    </motion.div>
  )
}

function TransactionPanel() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#292B35] p-6 sm:p-8 lg:p-9">
      <div className="absolute -right-24 -top-24 h-[300px] w-[300px] rounded-full bg-[#6D56D2]/20 blur-[100px]" />
      <div className="absolute -bottom-32 -left-20 h-[250px] w-[250px] rounded-full bg-[#E47745]/10 blur-[90px]" />

      <div className="relative mb-9 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
            <span className="text-[9px] font-bold tracking-[0.2em] text-[#B7A8FF]">
              SYSTEM ARCHITECTURE
            </span>
          </div>
          <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            From agent intent to network.
          </h3>
        </div>

        <div className="rounded-full border border-[#9A83FF]/20 bg-[#9A83FF]/10 px-3 py-2">
          <span className="text-[8px] font-bold tracking-[0.15em] text-[#B7A8FF]">
            CONCEPTUAL MODEL
          </span>
        </div>
      </div>

      <div className="relative">
        <div className="absolute bottom-10 left-[20px] top-5 w-px bg-gradient-to-b from-[#9A83FF] via-[#E47745] to-white/10" />

        <div className="space-y-6">
          {transactionSteps.map((step, index) => (
            <PipelineStep
              key={step.number}
              step={step}
              index={index}
            />
          ))}
        </div>
      </div>

      <div className="relative mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E47745]/10 text-[#E47745]">
            <LockKeyhole size={14} />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-white">
              Inspect before execution
            </p>
            <p className="mt-1 text-[9px] text-white/35">
              Testing workflow illustration
            </p>
          </div>
        </div>

        <span className="text-[8px] font-bold tracking-[0.13em] text-white/30">
          NOT A LIVE PAYMENT
        </span>
      </div>
    </div>
  )
}

function Stellar() {
  return (
    <section
      id="stellar"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-20 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-28"
    >
      <div className="relative mx-auto max-w-[1440px]">
        <div className="mb-14 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#6D56D2] dark:text-[#9A83FF]">
                The network behind the experience
              </span>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="max-w-4xl text-[42px] font-semibold leading-[0.98] tracking-[-0.065em] text-[#20232B] dark:text-white sm:text-6xl lg:text-[76px]"
            >
              Autonomous agents.
              <br />
              <span className="text-[#6D56D2] dark:text-[#9A83FF]">
                A network built for payments.
              </span>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="max-w-md text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] lg:justify-self-end lg:pb-2"
          >
            AgentPit explores how autonomous agents can interact with payment
            infrastructure through controlled, inspectable workflows designed
            with the Stellar ecosystem in mind.
          </motion.p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative flex min-h-[490px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#20232B] p-6 sm:p-9"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(109,86,210,0.22),transparent_48%)]" />

            <div className="relative flex items-center justify-between gap-3">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
                Network foundation
              </span>
              <span className="rounded-full border border-white/10 px-3 py-2 text-[8px] font-semibold tracking-wider text-white/50">
                STELLAR ECOSYSTEM
              </span>
            </div>

            <div className="relative flex flex-1 flex-col justify-center">
              <NetworkOrb />

              <div className="mt-2">
                <p className="mb-3 text-[9px] font-bold tracking-[0.2em] text-[#E47745]">
                  AGENTPIT × STELLAR
                </p>

                <h3 className="text-4xl font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-5xl">
                  Built around
                  <span className="block text-[#B7A8FF]">Stellar.</span>
                </h3>

                <p className="mt-4 max-w-sm text-xs leading-6 text-white/45">
                  Exploring the future of autonomous payments with a network
                  designed for moving value.
                </p>
              </div>
            </div>

            <div className="relative flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-[9px] text-white/40">
                PAYMENT INFRASTRUCTURE
              </span>
              <ArrowUpRight size={17} className="text-[#B7A8FF]" />
            </div>
          </motion.div>

          <TransactionPanel />
        </div>

        <div className="mt-16">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                What this enables
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-[#20232B] dark:text-white sm:text-3xl">
                Designed for agentic payments.
              </h3>
            </div>

            <span className="text-[9px] font-medium tracking-wider text-[#A6A49D] dark:text-[#85899A]">
              THREE CORE CAPABILITIES
            </span>
          </div>

          <div className="grid border-y border-[#DCD9D0] dark:border-[#363A49] sm:grid-cols-3 sm:divide-x sm:divide-[#DCD9D0] sm:dark:divide-[#363A49]">
            {capabilities.map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12, duration: 0.5 }}
                  className="group relative py-7 sm:px-6 lg:px-8"
                >
                  <div className="mb-7 flex items-center justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-1"
                      style={{
                        backgroundColor: `${item.color}15`,
                        color: item.color,
                      }}
                    >
                      <Icon size={19} />
                    </div>

                    <span className="text-[9px] font-bold tracking-[0.15em] text-[#A6A49D] dark:text-[#85899A]">
                      {item.number}
                    </span>
                  </div>

                  <h4 className="text-base font-semibold tracking-tight text-[#20232B] dark:text-white">
                    {item.title}
                  </h4>

                  <p className="mt-3 max-w-xs text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                    {item.description}
                  </p>

                  <div
                    className="mt-6 h-[2px] w-8 transition-all duration-500 group-hover:w-16"
                    style={{ backgroundColor: item.color }}
                  />
                </motion.div>
              )
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-xl font-semibold tracking-[-0.04em] text-[#20232B] dark:text-white sm:text-2xl">
              Test the intelligence behind every payment.
            </h3>
            <p className="mt-2 text-xs text-[#686D78] dark:text-[#C0C4D0]">
              Prove the behaviour before trusting the execution.
            </p>
          </div>

          <a
            href="https://stellar.org/"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex w-fit items-center gap-4 rounded-full bg-[#20232B] px-6 py-4 text-xs font-semibold text-white transition-all duration-300 hover:bg-[#6D56D2] dark:bg-[#252936] dark:hover:bg-[#6D56D2]"
          >
            Explore Stellar
            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default Stellar
