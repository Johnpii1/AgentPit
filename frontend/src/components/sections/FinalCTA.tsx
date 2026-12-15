
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ArrowRight,
  Bot,
  SlidersHorizontal,
  FlaskConical,
  ShieldAlert,
  BadgeCheck,
  Crosshair,
  Activity,
  ShieldCheck,
} from 'lucide-react'

const capabilities = [
  {
    number: '01',
    title: 'Configure',
    description: 'Connect your autonomous payment agent.',
    icon: Bot,
  },
  {
    number: '02',
    title: 'Set boundaries',
    description: 'Define spending limits and permissions.',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    title: 'Simulate',
    description: 'Challenge decisions in controlled scenarios.',
    icon: FlaskConical,
  },
  {
    number: '04',
    title: 'Detect',
    description: 'Expose risky actions and policy violations.',
    icon: ShieldAlert,
  },
  {
    number: '05',
    title: 'Evaluate',
    description: 'Review results before deployment.',
    icon: BadgeCheck,
  },
]

const checks = [
  'Spending boundaries',
  'Destination permissions',
  'Transaction behaviour',
]

function TestingVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[490px]">
      {/* Ambient background */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.35, 0.55, 0.35],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D56D2]/20 blur-[100px]"
      />

      {/* Orbit rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[390px] w-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.10]"
      />

      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]"
      />

      {/* Floating markers */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-2 top-[17%] z-20 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E47745] text-white shadow-[0_12px_35px_rgba(228,119,69,0.25)] sm:-left-5"
      >
        <Crosshair size={19} />
      </motion.div>

      <motion.div
        animate={{ y: [0, 9, 0], rotate: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-2 bottom-[19%] z-20 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6D56D2] text-white shadow-[0_12px_35px_rgba(109,86,210,0.3)] sm:-right-5"
      >
        <ShieldCheck size={19} />
      </motion.div>

      {/* Main testing panel */}
      <motion.div
        initial={{ opacity: 0, y: 25, rotateX: 8 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 overflow-hidden rounded-[26px] bg-[#292C37] p-5 shadow-[0_35px_100px_rgba(0,0,0,0.3)] sm:p-7"
      >
        {/* Panel heading */}
        <div className="flex items-center justify-between border-b border-white/[0.09] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D56D2]/20 text-[#B2A2FF]">
              <Activity size={17} />
            </div>

            <div>
              <p className="text-xs font-semibold text-white">
                Agent evaluation
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.15em] text-white/35">
                Testing environment
              </p>
            </div>
          </div>

          <span className="flex items-center gap-2 rounded-full bg-[#6D56D2]/15 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#B2A2FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
            Simulation
          </span>
        </div>

        {/* Agent identity */}
        <div className="mt-6 flex items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06] text-[#B2A2FF]">
            <Bot size={27} strokeWidth={1.5} />

            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#292C37] bg-[#E47745]"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              Autonomous payment agent
            </p>
            <p className="mt-1 text-xs text-white/40">
              Evaluating configured behaviour
            </p>
          </div>
        </div>

        {/* Policy checks */}
        <div className="mt-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
              Evaluation criteria
            </span>
            <span className="text-[9px] text-white/30">03 checks</span>
          </div>

          <div className="space-y-3">
            {checks.map((check, index) => (
              <motion.div
                key={check}
                initial={{ opacity: 0, x: 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35 + index * 0.15, duration: 0.45 }}
                className="flex items-center justify-between rounded-xl bg-white/[0.045] px-4 py-3.5"
              >
                <span className="text-xs text-white/75">{check}</span>

                <span className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-wider text-[#B2A2FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
                  Review
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Evaluation footer */}
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.09] pt-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.16em] text-white/35">
              Next stage
            </p>
            <p className="mt-1 text-xs font-semibold text-white/80">
              Readiness assessment
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6D56D2] text-white">
            <ArrowUpRight size={17} />
          </div>
        </div>
      </motion.div>

      <p className="relative z-10 mt-5 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-white/30">
        Illustrative interface · Not a live transaction
      </p>
    </div>
  )
}

function FinalCTA() {
  return (
    <section
      id="final-cta"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 pb-16 pt-24 sm:px-8 sm:pb-20 lg:pt-32"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="grid gap-8 lg:grid-cols-[1fr_0.65fr] lg:items-end"
        >
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78]">
                From configuration to confidence
              </span>
            </div>

            <h2 className="max-w-[820px] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-[#20232B] sm:text-6xl lg:text-[82px]">
              Don't trust
              <span className="text-[#6D56D2]"> assumptions.</span>
              <br />
              Test behaviour.
            </h2>
          </div>

          <p className="max-w-[390px] text-sm leading-7 text-[#686D78] lg:justify-self-end lg:pb-2 sm:text-base">
            Autonomous payment agents need more than instructions. They need
            boundaries, challenging scenarios, and evidence that their
            decisions follow the rules.
          </p>
        </motion.div>

        {/* Five-step process */}
        <div className="mt-20 lg:mt-24">
          <div className="mb-7 flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78]">
              The AgentPit process
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6D56D2]">
              05 stages
            </span>
          </div>

          <div className="grid border-y border-[#20232B]/15 sm:grid-cols-2 lg:grid-cols-5">
            {capabilities.map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: index * 0.08, duration: 0.5 }}
                  className={`group relative py-7 sm:px-5 lg:px-6 ${
                    index !== 0
                      ? 'border-t border-[#20232B]/10 sm:border-l sm:border-t-0'
                      : ''
                  } ${
                    index === 2
                      ? 'sm:border-l-0 lg:border-l lg:border-t-0'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-widest text-[#686D78]/60">
                      / {item.number}
                    </span>

                    <Icon
                      size={19}
                      strokeWidth={1.6}
                      className="text-[#6D56D2] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6"
                    />
                  </div>

                  <h3 className="mt-7 text-lg font-semibold tracking-tight text-[#20232B]">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-[210px] text-xs leading-6 text-[#686D78]">
                    {item.description}
                  </p>

                  <div className="mt-6 h-[2px] w-8 bg-[#6D56D2]/35 transition-all duration-300 group-hover:w-full group-hover:bg-[#6D56D2]" />
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Final action experience */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-24 overflow-hidden bg-[#20232B] px-6 py-14 sm:mt-32 sm:px-10 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Background details */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px)',
                backgroundSize: '42px 42px',
                maskImage:
                  'linear-gradient(to right, transparent, black 70%)',
              }}
            />
          </div>

          <motion.div
            animate={{
              x: [0, 25, 0],
              y: [0, -15, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full bg-[#6D56D2]/20 blur-[110px]"
          />

          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-48 left-[15%] h-[360px] w-[360px] rounded-full bg-[#E47745]/10 blur-[100px]"
          />

          <div className="relative z-10 grid items-center gap-16 lg:grid-cols-[1fr_0.9fr] lg:gap-12">
            {/* CTA copy */}
            <div>
              <div className="mb-8 flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#9A83FF] shadow-[0_0_14px_#9A83FF]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
                  Your testing ground awaits
                </span>
              </div>

              <h3 className="max-w-[650px] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-[#F5F3ED] sm:text-6xl lg:text-[76px]">
                Let your agent
                <span className="block text-[#9A83FF]">
                  prove itself.
                </span>
              </h3>

              <p className="mt-7 max-w-[440px] text-sm leading-7 text-white/55 sm:text-base">
                Put autonomous payment behaviour under pressure in a
                controlled environment. Find the weaknesses before deployment.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                {/* Primary CTA */}
                <motion.a
                  href="#challenges"
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#5B45BD]"
                >
                  Enter the Arena
                  <ArrowUpRight size={17} />
                </motion.a>

                {/* Secondary CTA */}
                <motion.a
                  href="#how-it-works"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-4 text-sm font-medium text-white/65 transition-all hover:border-white/35 hover:text-white"
                >
                  See how it works
                  <ArrowRight size={16} />
                </motion.a>
              </div>
            </div>

            {/* Visual */}
            <TestingVisual />
          </div>

          {/* Bottom signature */}
          <div className="relative z-10 mt-16 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
              AgentPit / Autonomous payment testing
            </span>

            <span className="text-[9px] uppercase tracking-[0.16em] text-white/30">
              Built for agents that move value.
            </span>
          </div>
        </motion.div>

        {/* Closing statement */}
        <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#686D78]">
            AgentPit · The AI Payment Testing Arena
          </span>

          <span className="text-[10px] uppercase tracking-[0.14em] text-[#686D78]">
            Simulate the risk. Understand the behaviour.
          </span>
        </div>
      </div>
    </section>
  )
}

export default FinalCTA
