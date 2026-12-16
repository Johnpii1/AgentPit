
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  BrainCircuit,
  Fingerprint,
  Globe2,
  GitBranch,
  LockKeyhole,
  ScanEye,
  SlidersHorizontal,
  Zap,
  Network,
  Workflow,
  CircleDot,
} from 'lucide-react'

const capabilities = [
  {
    id: '01',
    title: 'Policy engine',
    description:
      'Set spending limits, permissions, and rules every agent must follow.',
    icon: SlidersHorizontal,
    tag: 'CONTROL',
    detail: 'Define the boundaries',
  },
  {
    id: '02',
    title: 'Simulation environment',
    description:
      'Run realistic payment scenarios without moving real funds.',
    icon: GitBranch,
    tag: 'SIMULATION',
    detail: 'Test the decisions',
  },
  {
    id: '03',
    title: 'Risk detection',
    description:
      'Expose suspicious behaviour and decisions that break your rules.',
    icon: ScanEye,
    tag: 'PROTECTION',
    detail: 'Identify the risks',
  },
  {
    id: '04',
    title: 'Agent evaluation',
    description:
      'Measure how reliably an agent follows its instructions.',
    icon: BrainCircuit,
    tag: 'INTELLIGENCE',
    detail: 'Evaluate behaviour',
  },
  {
    id: '05',
    title: 'Transaction monitoring',
    description:
      'Trace payment activity and inspect the reasoning behind actions.',
    icon: Fingerprint,
    tag: 'VISIBILITY',
    detail: 'Inspect every action',
  },
  {
    id: '06',
    title: 'Stellar integration',
    description:
      'Prepare autonomous payment workflows for the Stellar ecosystem.',
    icon: Globe2,
    tag: 'NETWORK',
    detail: 'Connect to Stellar',
  },
]

const architecture = [
  { label: 'POLICY', icon: SlidersHorizontal, number: '01' },
  { label: 'SIMULATION', icon: GitBranch, number: '02' },
  { label: 'DETECTION', icon: ScanEye, number: '03' },
  { label: 'EVALUATION', icon: BrainCircuit, number: '04' },
]

function SystemArchitecture() {
  return (
    <div className="relative overflow-hidden rounded-[30px] bg-[#20232B] p-6 text-white dark:bg-[#1B1A25] sm:p-9 lg:p-11">
      {/* Background texture */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      </div>

      <div className="pointer-events-none absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full bg-[#6D56D2]/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-[400px] w-[400px] rounded-full bg-[#E47745]/10 blur-[120px]" />

      <div className="relative">
        {/* Architecture header */}
        <div className="flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
              <span className="text-[9px] font-bold tracking-[0.2em] text-white/45">
                SYSTEM ARCHITECTURE
              </span>
            </div>
            <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
              The AgentPit framework
            </h3>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-2">
            <Network size={13} className="text-[#B7A8FF]" />
            <span className="text-[9px] font-bold tracking-wider text-white/55">
              SIX CAPABILITY LAYERS
            </span>
          </div>
        </div>

        {/* Architecture diagram */}
        <div className="relative py-12 sm:py-16">
          <div className="absolute left-[8%] right-[8%] top-[calc(50%-1px)] hidden h-px bg-white/10 lg:block" />

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute left-[8%] right-[8%] top-[calc(50%-1px)] hidden h-px origin-left bg-gradient-to-r from-[#6D56D2] via-[#9A83FF] to-[#E47745] lg:block"
          />

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {architecture.map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.12,
                  }}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#20232B] font-mono text-[9px] text-white/40 dark:bg-[#1B1A25]">
                    {item.number}
                  </div>

                  <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[22px] border border-[#9A83FF]/25 bg-[#302A46] text-[#B7A8FF] shadow-[0_0_35px_rgba(109,86,210,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#9A83FF]/60 sm:h-[88px] sm:w-[88px]">
                    <div className="absolute inset-2 rounded-[16px] border border-white/[0.06]" />
                    <Icon size={26} strokeWidth={1.7} />
                  </div>

                  <p className="mt-4 text-[9px] font-extrabold tracking-[0.13em] text-white/65 sm:text-[10px]">
                    {item.label}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Central control layer */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="relative overflow-hidden rounded-2xl border border-[#9A83FF]/25 bg-[#6D56D2]/[0.13] p-5 sm:p-7"
        >
          <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full bg-[#9A83FF]/10 blur-[65px]" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6D56D2]/30 text-[#C9BEFF]">
                <Workflow size={22} />
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.17em] text-[#B7A8FF]">
                  CENTRAL CONTROL LAYER
                </p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl">
                  AgentPit testing environment
                </h4>
                <p className="mt-2 max-w-lg text-xs leading-6 text-white/45">
                  One environment connecting agent instructions, payment
                  simulations, risk checks, and evaluation.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 sm:self-auto">
              <LockKeyhole size={12} className="text-[#B7A8FF]" />
              <span className="text-[9px] font-bold tracking-wider text-white/55">
                CONTROLLED TESTING
              </span>
            </div>
          </div>
        </motion.div>

        {/* Bottom metadata */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CircleDot size={12} className="text-[#E47745]" />
            <span className="text-[9px] font-bold tracking-[0.14em] text-white/35">
              BUILT FOR AUTONOMOUS PAYMENTS
            </span>
          </div>
          <span className="font-mono text-[9px] text-white/25">
            AP / ARCHITECTURE 001
          </span>
        </div>
      </div>
    </div>
  )
}

function FeatureItem({
  feature,
  index,
}: {
  feature: (typeof capabilities)[number]
  index: number
}) {
  const Icon = feature.icon

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
      className="group relative border-t border-[#DCD9D0] py-8 dark:border-[#363443]"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#A1A09A] dark:text-[#777B89]">
          / {feature.id}
        </span>
        <span className="text-[9px] font-bold tracking-[0.15em] text-[#A1A09A] transition-colors group-hover:text-[#6D56D2] dark:text-[#777B89] dark:group-hover:text-[#BBAAFF]">
          {feature.tag}
        </span>
      </div>

      <div className="mt-7 flex items-start gap-4">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAE6DD] text-[#6D56D2] transition-all duration-300 group-hover:bg-[#6D56D2] group-hover:text-white dark:bg-[#292638] dark:text-[#BBAAFF] dark:group-hover:bg-[#6D56D2] dark:group-hover:text-white">
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h4 className="text-lg font-bold tracking-tight text-[#20232B] transition-colors group-hover:text-[#6D56D2] dark:text-[#F1F0F5] dark:group-hover:text-[#BBAAFF]">
            {feature.title}
          </h4>
          <p className="mt-3 max-w-sm text-sm leading-7 text-[#686D78] dark:text-[#A6A8B5]">
            {feature.description}
          </p>
        </div>
      </div>

      <div className="mt-7 flex items-center justify-between">
        <span className="text-[9px] font-extrabold tracking-[0.13em] text-[#A29D93] dark:text-[#777B89]">
          {feature.detail}
        </span>
        <ArrowUpRight
          size={16}
          className="text-[#B5B0A6] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#6D56D2] dark:text-[#777B89] dark:group-hover:text-[#BBAAFF]"
        />
      </div>
    </motion.article>
  )
}

function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-[#F1F0F5] sm:px-8 lg:py-32"
    >
      <div className="pointer-events-none absolute -right-64 top-20 h-[500px] w-[500px] rounded-full bg-[#6D56D2]/[0.045] blur-[130px] dark:bg-[#9A83FF]/[0.08]" />

      <div className="relative mx-auto max-w-[1440px]">
        {/* Introduction */}
        <div className="mb-16 grid gap-10 lg:mb-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-7 flex items-center gap-3"
            >
              <span className="h-px w-9 bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#BBAAFF]">
                Inside AgentPit
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65 }}
              className="max-w-4xl text-[clamp(3rem,6.5vw,6.5rem)] font-extrabold leading-[0.94] tracking-[-0.075em] text-[#20232B] dark:text-[#F1F0F5]"
            >
              More than a
              <br />
              <span className="text-[#6D56D2] dark:text-[#9A83FF]">
                testing tool.
              </span>
              <br />
              A control system.
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="max-w-md lg:justify-self-end"
          >
            <div className="mb-5 h-px w-14 bg-[#E47745]" />
            <p className="text-base leading-8 text-[#686D78] dark:text-[#A6A8B5] sm:text-lg">
              Autonomous payment agents need more than the ability to execute.
              They need boundaries, visibility, and a way to prove their
              behaviour before deployment.
            </p>
            <p className="mt-6 text-[10px] font-extrabold tracking-[0.15em] text-[#A29D93] dark:text-[#777B89]">
              SIX CAPABILITIES. ONE TESTING FRAMEWORK.
            </p>
          </motion.div>
        </div>

        {/* System architecture */}
        <SystemArchitecture />

        {/* Capability introduction */}
        <div className="mb-10 mt-24 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <Zap size={15} className="text-[#E47745]" />
              <span className="text-[10px] font-extrabold tracking-[0.18em] text-[#E47745]">
                THE CAPABILITY STACK
              </span>
            </div>

            <h3 className="text-3xl font-extrabold tracking-[-0.055em] text-[#20232B] dark:text-[#F1F0F5] sm:text-5xl">
              Every layer has a purpose.
            </h3>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#686D78] dark:text-[#A6A8B5]">
            Six connected capabilities designed to help developers inspect
            and evaluate autonomous payment behaviour.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((feature, index) => (
            <FeatureItem
              key={feature.id}
              feature={feature}
              index={index}
            />
          ))}
        </div>

        {/* Closing statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 flex flex-col justify-between gap-7 border-t border-[#DCD9D0] pt-8 dark:border-[#363443] sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xl font-extrabold tracking-tight text-[#20232B] dark:text-[#F1F0F5] sm:text-2xl">
              Intelligence needs boundaries.
            </p>
            <p className="mt-2 text-sm text-[#686D78] dark:text-[#A6A8B5]">
              Give your agent a place to prove itself.
            </p>
          </div>

          <a
            href="#challenges"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#20232B] px-6 py-4 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#6D56D2] dark:bg-[#292638] dark:hover:bg-[#6D56D2]"
          >
            Explore the challenges
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-x-1">
              <ArrowUpRight size={15} />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default Features
