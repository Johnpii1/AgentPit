
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ArrowRight,
  Bot,
  SlidersHorizontal,
  FlaskConical,
  ShieldAlert,
  BadgeCheck,
} from 'lucide-react'

const capabilities = [
  {
    number: '01',
    title: 'Configure agents',
    description:
      'Bring your autonomous payment agent into the testing environment.',
    icon: Bot,
    color: '#9A83FF',
  },
  {
    number: '02',
    title: 'Define boundaries',
    description:
      'Set spending limits, permissions, and rules for agent behaviour.',
    icon: SlidersHorizontal,
    color: '#E47745',
  },
  {
    number: '03',
    title: 'Run simulations',
    description:
      'Put payment decisions through controlled transaction scenarios.',
    icon: FlaskConical,
    color: '#9A83FF',
  },
  {
    number: '04',
    title: 'Detect risks',
    description:
      'Expose suspicious actions, policy violations, and unexpected behaviour.',
    icon: ShieldAlert,
    color: '#E47745',
  },
  {
    number: '05',
    title: 'Validate readiness',
    description:
      'Review the results and determine whether your agent is ready for deployment.',
    icon: BadgeCheck,
    color: '#9A83FF',
  },
]

function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 sm:px-8 lg:py-32">
      <div className="mx-auto max-w-[1240px]">

        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end"
        >
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] shadow-[0_0_12px_#9A83FF]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78]">
                The AgentPit advantage
              </span>
            </div>

            <h2 className="max-w-[800px] text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#20232B] sm:text-5xl lg:text-[72px]">
              Before agents
              <span className="text-[#6D56D2]"> move money,</span>
              <br />
              put them to the test.
            </h2>
          </div>

          <div className="max-w-[410px] lg:justify-self-end">
            <p className="text-sm leading-7 text-[#686D78] sm:text-base">
              AgentPit is a testing arena for autonomous payment agents.
              Configure their permissions, simulate transactions, challenge
              their decisions, and uncover risks before real money is involved.
            </p>

            <motion.a
              href="#how-it-works"
              whileHover={{ x: 5 }}
              className="mt-6 inline-flex items-center gap-3 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2]"
            >
              Discover how it works
              <ArrowUpRight size={17} />
            </motion.a>
          </div>
        </motion.div>

        {/* Capabilities */}
        <div className="mt-20 sm:mt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-9 flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6D56D2]">
                Inside the arena
              </span>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#20232B] sm:text-3xl">
                Everything starts with a test.
              </h3>
            </div>

            <span className="text-xs text-[#686D78]">
              Five capabilities. One testing environment.
            </span>
          </motion.div>

          <div className="divide-y divide-[#20232B]/10 border-y border-[#20232B]/10">
            {capabilities.map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ x: 7 }}
                  className="group grid gap-4 py-7 sm:grid-cols-[70px_1fr_1fr_40px] sm:items-center sm:gap-6 sm:py-8"
                >
                  <span className="text-xs font-semibold tracking-widest text-[#686D78]/60">
                    / {item.number}
                  </span>

                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `${item.color}15`,
                        color: item.color,
                      }}
                    >
                      <Icon size={19} strokeWidth={1.7} />
                    </div>

                    <h4 className="text-base font-semibold text-[#20232B] sm:text-lg">
                      {item.title}
                    </h4>
                  </div>

                  <p className="max-w-[390px] text-sm leading-6 text-[#686D78]">
                    {item.description}
                  </p>

                  <ArrowUpRight
                    size={19}
                    className="hidden text-[#686D78]/50 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#6D56D2] sm:block"
                  />
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Final action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="relative mt-24 overflow-hidden rounded-[24px] bg-[#20232B] px-7 py-12 sm:mt-32 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          <motion.div
            animate={{
              x: [0, 25, 0],
              y: [0, -18, 0],
              scale: [1, 1.12, 1],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#6D56D2]/20 blur-[90px]"
          />

          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-[#E47745]/15 blur-[90px]"
          />

          <div className="relative z-10 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-[700px]">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A83FF]">
                Your agent's next step
              </span>

              <h3 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-[-0.05em] text-[#F5F3ED] sm:text-5xl lg:text-6xl">
                Don't just deploy.
                <span className="block text-[#9A83FF]">
                  Prove it's ready.
                </span>
              </h3>

              <p className="mt-6 max-w-[510px] text-sm leading-7 text-white/55 sm:text-base">
                Give your autonomous payment agent a place to fail safely,
                learn from every test, and earn its way to deployment.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <motion.a
                href="#challenges"
                whileHover={{ scale: 1.04, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#5B45BD]"
              >
                Enter the Arena
                <ArrowUpRight size={17} />
              </motion.a>

              <motion.a
                href="#how-it-works"
                whileHover={{ x: 4 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-4 text-sm font-medium text-white/75 transition-colors hover:border-white/50 hover:text-white"
              >
                How it works
                <ArrowRight size={16} />
              </motion.a>
            </div>
          </div>
        </motion.div>

        {/* Closing note */}
        <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#686D78]">
            AgentPit · The AI Payment Testing Arena
          </span>

          <span className="text-[10px] uppercase tracking-[0.14em] text-[#686D78]">
            Autonomous payments deserve a testing ground.
          </span>
        </div>
      </div>
    </section>
  )
}

export default FinalCTA
