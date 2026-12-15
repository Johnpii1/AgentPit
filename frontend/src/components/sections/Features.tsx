
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  BrainCircuit,
  Fingerprint,
  Globe2,
  GitBranch,
  LockKeyhole,
  ScanEye,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react'

const capabilities = [
  {
    id: '01',
    title: 'Policy engine',
    description: 'Set spending limits, permissions, and rules every agent must follow.',
    icon: SlidersHorizontal,
    tag: 'CONTROL',
  },
  {
    id: '02',
    title: 'Simulation environment',
    description: 'Run realistic payment scenarios without moving real funds.',
    icon: GitBranch,
    tag: 'SIMULATION',
  },
  {
    id: '03',
    title: 'Risk detection',
    description: 'Expose suspicious behaviour and decisions that break your rules.',
    icon: ScanEye,
    tag: 'PROTECTION',
  },
  {
    id: '04',
    title: 'Agent evaluation',
    description: 'Measure how reliably an agent follows its instructions.',
    icon: BrainCircuit,
    tag: 'INTELLIGENCE',
  },
  {
    id: '05',
    title: 'Transaction monitoring',
    description: 'Trace payment activity and inspect the reasoning behind actions.',
    icon: Fingerprint,
    tag: 'VISIBILITY',
  },
  {
    id: '06',
    title: 'Stellar integration',
    description: 'Prepare autonomous payment workflows for the Stellar ecosystem.',
    icon: Globe2,
    tag: 'NETWORK',
  },
]

const orbitNodes = [
  { label: 'POLICY', angle: 0, icon: SlidersHorizontal },
  { label: 'SIMULATE', angle: 90, icon: Activity },
  { label: 'DETECT', angle: 180, icon: ScanEye },
  { label: 'VERIFY', angle: 270, icon: ShieldCheck },
]

function AgentCore() {
  return (
    <div className="relative flex min-h-[590px] items-center justify-center overflow-hidden rounded-[30px] border border-[#34313F] bg-[#20232B] px-4 py-12 sm:px-8">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D56D2]/20 blur-[110px]" />
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-[#E47745]/10 blur-[90px]" />
      </div>

      {/* Header */}
      <div className="absolute left-6 right-6 top-6 z-20 flex items-center justify-between sm:left-9 sm:right-9">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#B7A8FF]">
            <Zap size={15} />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              AgentPit core
            </p>
            <p className="mt-0.5 text-[9px] text-white/35">
              Autonomous payment protection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9A83FF]" />
          <span className="text-[9px] font-medium uppercase tracking-wider text-white/55">
            System active
          </span>
        </div>
      </div>

      {/* Central visual */}
      <div className="relative z-10 flex h-[390px] w-full max-w-[570px] items-center justify-center">
        {/* Outer orbit */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[340px] w-[340px] rounded-full border border-dashed border-[#9A83FF]/30 sm:h-[430px] sm:w-[430px]"
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-[#E47745] shadow-[0_0_15px_#E47745]" />
          <span className="absolute bottom-8 right-8 h-2 w-2 rounded-full bg-[#9A83FF] shadow-[0_0_15px_#9A83FF]" />
        </motion.div>

        {/* Inner orbit */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[260px] w-[260px] rounded-full border border-[#9A83FF]/25 sm:h-[330px] sm:w-[330px]"
        >
          <span className="absolute right-7 top-8 h-2 w-2 rounded-full bg-[#E47745] shadow-[0_0_15px_#E47745]" />
          <span className="absolute bottom-8 left-8 h-2 w-2 rounded-full bg-[#B7A8FF]" />
        </motion.div>

        {/* Orbit nodes */}
        {orbitNodes.map((node) => {
          const Icon = node.icon
          const positions: Record<number, string> = {
            0: 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2',
            90: 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2',
            180: 'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2',
            270: 'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2',
          }

          return (
            <div
              key={node.label}
              className={`absolute z-20 ${positions[node.angle]}`}
            >
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#9A83FF]/30 bg-[#2B2937] text-[#B7A8FF] shadow-[0_0_25px_rgba(109,86,210,0.15)] sm:h-12 sm:w-12">
                  <Icon size={18} />
                </div>
                <span className="text-[8px] font-semibold tracking-[0.15em] text-white/45">
                  {node.label}
                </span>
              </div>
            </div>
          )
        })}

        {/* Central core */}
        <motion.div
          animate={{ scale: [1, 1.035, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#9A83FF]/50 bg-[#302A46] shadow-[0_0_70px_rgba(109,86,210,0.35),inset_0_0_30px_rgba(154,131,255,0.12)] sm:h-44 sm:w-44"
        >
          <div className="absolute inset-3 rounded-full border border-dashed border-[#B7A8FF]/30" />
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6D56D2]/30 text-[#D1C7FF]">
            <BrainCircuit size={25} />
          </div>
          <p className="text-xs font-bold tracking-[0.2em] text-white">
            AGENT
          </p>
          <p className="mt-1 text-[8px] uppercase tracking-[0.2em] text-[#B7A8FF]">
            Decision core
          </p>
        </motion.div>

        {/* Animated energy particles */}
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[190px] w-[190px] rounded-full border border-transparent border-t-[#E47745]/80 sm:h-[230px] sm:w-[230px]"
        />
        <motion.span
          animate={{ rotate: -360 }}
          transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[220px] w-[220px] rounded-full border border-transparent border-b-[#9A83FF]/70 sm:h-[280px] sm:w-[280px]"
        />
      </div>

      {/* Bottom status */}
      <div className="absolute bottom-6 left-6 right-6 z-20 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 sm:left-9 sm:right-9">
        <div className="flex items-center gap-2">
          <LockKeyhole size={13} className="text-[#B7A8FF]" />
          <span className="text-[9px] uppercase tracking-[0.15em] text-white/45">
            Isolated testing environment
          </span>
        </div>
        <span className="font-mono text-[9px] text-white/30">
          AP / SYSTEM 001
        </span>
      </div>
    </div>
  )
}

function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Heading */}
        <div className="mb-16 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-6 flex items-center gap-3"
            >
              <span className="h-px w-9 bg-[#6D56D2]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6D56D2]">
                Inside the machine
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.06em] text-[#20232B] sm:text-6xl lg:text-[76px]"
            >
              Intelligence needs
              <span className="text-[#6D56D2]"> boundaries.</span>
              <br />
              Payments need
              <span className="text-[#E47745]"> proof.</span>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-md text-sm leading-7 text-[#686D78] lg:justify-self-end"
          >
            AgentPit brings the essential layers of autonomous payment
            protection into one testing environment. Every decision can be
            inspected before it becomes a transaction.
          </motion.p>
        </div>

        {/* Main visual */}
        <AgentCore />

        {/* Capabilities */}
        <div className="mb-12 mt-24 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6D56D2]">
              Six protection layers
            </p>
            <h3 className="text-3xl font-semibold tracking-[-0.045em] text-[#20232B] sm:text-5xl">
              Built into the system.
            </h3>
          </div>

          <p className="max-w-sm text-sm leading-6 text-[#686D78]">
            From the first instruction to the final payment decision, each
            layer has a job to do.
          </p>
        </div>

        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((feature, index) => {
            const Icon = feature.icon

            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
                className="group border-t border-[#DCD9D0] py-8"
              >
                <div className="mb-7 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#A1A09A]">
                    / {feature.id}
                  </span>
                  <span className="text-[9px] font-bold tracking-[0.15em] text-[#A1A09A]">
                    {feature.tag}
                  </span>
                </div>

                <div className="mb-5 flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E2D9] bg-white text-[#6D56D2] transition-all duration-300 group-hover:border-[#6D56D2] group-hover:bg-[#6D56D2] group-hover:text-white">
                    <Icon size={19} />
                  </div>
                  <h4 className="text-lg font-semibold tracking-tight text-[#20232B] transition-colors group-hover:text-[#6D56D2]">
                    {feature.title}
                  </h4>
                </div>

                <p className="max-w-sm text-sm leading-6 text-[#686D78]">
                  {feature.description}
                </p>

                <div className="mt-7 h-px w-0 bg-[#6D56D2] transition-all duration-500 group-hover:w-full" />
              </motion.article>
            )
          })}
        </div>

        {/* Closing statement */}
        <div className="mt-16 flex flex-col justify-between gap-6 border-t border-[#DCD9D0] pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xl font-semibold tracking-tight text-[#20232B]">
              Don't leave autonomous payments to chance.
            </p>
            <p className="mt-2 text-sm text-[#686D78]">
              Put your agent to the test.
            </p>
          </div>

          <a
            href="#challenges"
            className="group inline-flex w-fit items-center gap-3 rounded-full bg-[#20232B] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#6D56D2]"
          >
            Enter the arena
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-x-1">
              <ArrowUpRight size={15} />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default Features
