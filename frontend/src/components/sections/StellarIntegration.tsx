
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Activity,
  LockKeyhole,
} from 'lucide-react'
import stellarlogo from '../../assets/images/stellar1.png'

const transactionSteps = [
  {
    number: '01',
    label: 'Agent initiates',
    detail: 'Payment request received',
    status: 'RECEIVED',
  },
  {
    number: '02',
    label: 'AgentPit validates',
    detail: 'Rules and permissions checked',
    status: 'VERIFIED',
  },
  {
    number: '03',
    label: 'Stellar network',
    detail: 'Payment workflow prepared',
    status: 'READY',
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
      'Understand what an agent wants to do, and why it made that decision.',
    color: '#E47745',
  },
  {
    number: '03',
    icon: Zap,
    title: 'Payment-ready workflows',
    description:
      'Explore autonomous payment experiences designed around Stellar.',
    color: '#9A83FF',
  },
]

function TransactionPanel() {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#292B35] p-5 sm:p-7">
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#6D56D2]/20 blur-[90px]" />

      <div className="relative flex items-center justify-between border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2]/20 text-[#B7A8FF]">
            <Activity size={18} />
          </div>

          <div>
            <p className="text-[10px] font-bold tracking-[0.15em] text-white">
              PAYMENT PIPELINE
            </p>
            <p className="mt-1 text-[9px] text-white/35">
              Agent transaction lifecycle
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#9A83FF]/20 bg-[#9A83FF]/10 px-3 py-1.5">
          <motion.span
            className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-[8px] font-semibold tracking-wider text-[#B7A8FF]">
            LIVE PREVIEW
          </span>
        </div>
      </div>

      <div className="relative py-7">
        <div className="absolute bottom-12 left-[19px] top-12 w-px bg-gradient-to-b from-[#9A83FF] via-[#E47745] to-[#9A83FF]/20" />

        <div className="space-y-6">
          {transactionSteps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 0.5 }}
              className="relative flex items-center gap-4"
            >
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#9A83FF]/30 bg-[#353144] text-[10px] font-bold text-[#C8BCFF]">
                {step.number}
              </div>

              <div className="min-w-0 flex-1 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">
                    {step.label}
                  </p>
                  <span className="text-[8px] font-bold tracking-[0.12em] text-[#B7A8FF]">
                    {step.status}
                  </span>
                </div>

                <p className="mt-1 text-[10px] text-white/40">
                  {step.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 text-white/45">
          <LockKeyhole size={13} />
          <span className="text-[9px]">
            Controlled payment workflow
          </span>
        </div>

        <span className="text-[9px] text-white/30">
          CONCEPTUAL PREVIEW
        </span>
      </div>
    </div>
  )
}

function StellarLogo() {
  return (
    <motion.div
      animate={{
        y: [0, -12, 0, -7, 0],
      }}
      transition={{
        duration: 3.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      whileHover={{
        scale: 1.12,
        rotate: 5,
      }}
      className="mb-7 flex h-28 w-28 items-center justify-center"
    >
      <img
        src={stellarlogo}
        alt="Stellar logo"
        className="h-full w-full object-contain"
      />
    </motion.div>
  )
}

function Stellar() {
  return (
    <section
      id="stellar"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="relative mx-auto max-w-[1440px]">
        {/* Editorial heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-[#6D56D2]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2]">
                Infrastructure partnership
              </span>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.065em] text-[#20232B] sm:text-5xl lg:text-[68px]"
            >
              Autonomous money needs
              <span className="text-[#6D56D2]"> trusted rails.</span>
            </motion.h2>
          </div>

          <p className="max-w-sm text-sm leading-6 text-[#686D78] sm:pb-1">
            AgentPit explores how AI agents can interact with payment
            infrastructure through controlled, inspectable workflows
            built with Stellar in mind.
          </p>
        </div>

        {/* Main feature composition */}
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Clean Stellar identity panel */}
          <div className="relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#20232B] p-6 sm:p-8">
            <div className="relative flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                Network foundation
              </span>

              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[8px] text-white/50">
                STELLAR ECOSYSTEM
              </span>
            </div>

            <div className="relative mt-8">
              <StellarLogo />

              <h3 className="text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl">
                Built around
                <span className="block text-[#B7A8FF]">
                  Stellar.
                </span>
              </h3>

              <p className="mt-3 max-w-xs text-xs leading-6 text-white/45">
                Exploring the next generation of autonomous payment
                experiences on blockchain infrastructure.
              </p>
            </div>

            <div className="relative mt-8 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-[9px] text-white/40">
                AgentPit × Stellar
              </span>
              <ArrowUpRight size={16} className="text-[#B7A8FF]" />
            </div>
          </div>

          <TransactionPanel />
        </div>

        {/* Capability list */}
        <div className="mt-10 grid gap-6 border-t border-[#DCD9D0] pt-7 sm:grid-cols-3 sm:gap-8">
          {capabilities.map((item, index) => {
            const Icon = item.icon

            return (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12, duration: 0.5 }}
                className="group"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${item.color}15`,
                      color: item.color,
                    }}
                  >
                    <Icon size={17} />
                  </div>

                  <span className="text-[9px] font-semibold tracking-[0.15em] text-[#A6A49D]">
                    {item.number}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[#20232B]">
                  {item.title}
                </h3>

                <p className="mt-2 max-w-xs text-xs leading-5 text-[#686D78]">
                  {item.description}
                </p>
              </motion.div>
            )
          })}
        </div>

        {/* Closing CTA */}
        <div className="mt-9 flex flex-col justify-between gap-4 border-t border-[#DCD9D0] pt-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-semibold tracking-tight text-[#20232B] sm:text-lg">
              Test the intelligence behind every payment.
            </p>
            <p className="mt-1 text-xs text-[#686D78]">
              Before an autonomous agent gets the green light.
            </p>
          </div>

          <a
            href="https://stellar.org/"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#20232B] px-5 py-3 text-xs font-semibold text-white transition-all duration-300 hover:bg-[#6D56D2]"
          >
            Explore Stellar
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Stellar
