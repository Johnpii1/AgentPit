import { motion } from 'motion/react'
import {
  Bot,
  ShieldCheck,
  SlidersHorizontal,
  Activity,
  Rocket,
  Check,
  Zap,
  LockKeyhole,
  Network,
  CircleDollarSign,
} from 'lucide-react'

const stages = [
  {
    number: '01',
    title: 'Connect your agent',
    description:
      'Bring your autonomous payment agent into a controlled testing environment.',
    detail: 'AGENT INITIALIZATION',
    color: 'purple',
    icon: Bot,
    signals: ['Agent detected', 'Connection established', 'Ready to configure'],
  },
  {
    number: '02',
    title: 'Define its boundaries',
    description:
      'Set spending limits, permissions, approved destinations and transaction policies.',
    detail: 'POLICY CONFIGURATION',
    color: 'orange',
    icon: SlidersHorizontal,
    signals: ['Spending limits', 'Access permissions', 'Transaction rules'],
  },
  {
    number: '03',
    title: 'Put it to the test',
    description:
      'Run controlled payment scenarios and edge cases to uncover unexpected behavior.',
    detail: 'SIMULATION ENGINE',
    color: 'purple',
    icon: Activity,
    signals: ['Scenario execution', 'Behavior analysis', 'Risk detection'],
  },
  {
    number: '04',
    title: 'Verify before deployment',
    description:
      'Review the evidence, understand policy violations and assess readiness.',
    detail: 'READINESS REVIEW',
    color: 'orange',
    icon: Rocket,
    signals: ['Results reviewed', 'Risks identified', 'Readiness assessed'],
  },
]

function ChamberVisual({ index }: { index: number }) {
  const isPurple = index % 2 === 0

  return (
    <div className="relative mx-auto hidden h-[270px] w-full max-w-[290px] sm:block">
      {/* Atmospheric light */}
      <div
        className={`absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[65px] ${
          isPurple ? 'bg-[#6D56D2]/20' : 'bg-[#E47745]/20'
        }`}
      />

      {/* Outer technical ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: index === 2 ? 32 : 45,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute left-1/2 top-[46%] h-[205px] w-[205px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#6D56D2]/30 dark:border-[#9A83FF]/35"
      >
        <span
          className={`absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
            isPurple ? 'bg-[#9A83FF]' : 'bg-[#E47745]'
          } shadow-[0_0_15px_currentColor]`}
        />
      </motion.div>

      {/* Secondary orbit */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="absolute left-1/2 top-[46%] h-[165px] w-[165px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#9A83FF]/20 dark:border-[#9A83FF]/30"
      >
        <span className="absolute bottom-4 right-0 h-2 w-2 rounded-full bg-[#E47745] shadow-[0_0_12px_#E47745]" />
      </motion.div>

      {/* Main glass chamber */}
      <div className="absolute left-1/2 top-[45%] h-[175px] w-[155px] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-0 rounded-[42%_42%_25%_25%] border border-white/90 bg-gradient-to-br from-white/90 via-white/55 to-[#D8CCFF]/40 shadow-[inset_0_0_35px_rgba(109,86,210,0.12),0_25px_60px_rgba(32,35,43,0.09)] backdrop-blur-xl dark:border-white/15 dark:from-[#292638]/95 dark:via-[#1D1C29]/90 dark:to-[#30264C]/70 dark:shadow-[inset_0_0_35px_rgba(109,86,210,0.2),0_25px_60px_rgba(0,0,0,0.3)]" />

        {/* Chamber glass reflection */}
        <div className="absolute left-4 top-5 h-24 w-2 rounded-full bg-white/70 blur-[2px] dark:bg-white/20" />

        <div
          className={`absolute inset-x-4 top-2 h-5 rounded-full border ${
            isPurple
              ? 'border-[#9A83FF]/40 bg-[#9A83FF]/10'
              : 'border-[#E47745]/40 bg-[#E47745]/10'
          }`}
        />

        {/* Inner platform */}
        <div className="absolute bottom-5 left-1/2 h-4 w-[115px] -translate-x-1/2 rounded-full border border-white/80 bg-gradient-to-b from-white to-[#D9CEFA] shadow-[0_5px_15px_rgba(109,86,210,0.15)] dark:border-white/15 dark:from-[#454052] dark:to-[#292638]" />

        {/* Stage 1 - Agent */}
        {index === 0 && (
          <>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 top-[37px] flex h-[88px] w-[83px] -translate-x-1/2 flex-col items-center justify-center rounded-[25px] border border-[#9A83FF]/70 bg-gradient-to-br from-[#30264C] to-[#14101F] shadow-[0_15px_30px_rgba(109,86,210,0.3)]"
            >
              <Bot size={35} className="text-[#BBAAFF]" strokeWidth={1.5} />
              <div className="mt-2 flex gap-1">
                <span className="h-1 w-4 rounded-full bg-[#9A83FF]" />
                <span className="h-1 w-4 rounded-full bg-[#E47745]" />
              </div>
            </motion.div>

            <div className="absolute -left-6 top-[70px] rounded-xl border border-[#9A83FF]/40 bg-white/95 p-2.5 shadow-lg dark:border-[#9A83FF]/30 dark:bg-[#252331]">
              <Network size={20} className="text-[#6D56D2] dark:text-[#9A83FF]" />
            </div>
          </>
        )}

        {/* Stage 2 - Policy */}
        {index === 1 && (
          <>
            <div className="absolute left-1/2 top-[35px] w-[115px] -translate-x-1/2 rounded-xl border border-[#E47745]/25 bg-white/95 p-3 shadow-lg dark:border-[#E47745]/30 dark:bg-[#252331]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[8px] font-extrabold tracking-wider text-[#686D78] dark:text-[#C0C4D0]">
                  POLICY RULES
                </span>
                <ShieldCheck size={12} className="text-[#E47745]" />
              </div>

              {['Spending cap', 'Permissions', 'Destinations'].map((item) => (
                <div key={item} className="mb-2 flex items-center gap-2 last:mb-0">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-[#E47745]/15 text-[#E47745]">
                    <Check size={10} />
                  </span>
                  <span className="text-[9px] font-semibold text-[#20232B] dark:text-[#F1F0F5]">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="absolute -right-6 top-[70px] rounded-xl border border-[#E47745]/30 bg-white p-2.5 shadow-lg dark:border-[#E47745]/30 dark:bg-[#252331]">
              <LockKeyhole size={21} className="text-[#E47745]" />
            </div>
          </>
        )}

        {/* Stage 3 - Simulation */}
        {index === 2 && (
          <>
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute left-1/2 top-[40px] flex h-[85px] w-[115px] -translate-x-1/2 items-center justify-center rounded-xl border border-[#9A83FF]/40 bg-white/95 shadow-lg dark:border-[#9A83FF]/30 dark:bg-[#252331]"
            >
              <div className="flex h-12 items-end gap-2">
                {[20, 35, 26, 43, 30].map((height, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [height, height - 12, height] }}
                    transition={{
                      duration: 1.7,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                    className="w-3 rounded-t-sm bg-gradient-to-t from-[#6D56D2] to-[#B9A7FF]"
                    style={{ height }}
                  />
                ))}
              </div>
            </motion.div>

            <div className="absolute -left-6 top-[75px] rounded-xl border border-[#9A83FF]/40 bg-white p-2.5 shadow-lg dark:border-[#9A83FF]/30 dark:bg-[#252331]">
              <Activity size={21} className="text-[#6D56D2] dark:text-[#9A83FF]" />
            </div>

            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute bottom-[48px] left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-[#E47745] shadow-[0_0_15px_#E47745]"
            />
          </>
        )}

        {/* Stage 4 - Verification */}
        {index === 3 && (
          <>
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute left-1/2 top-[35px] flex h-[90px] w-[90px] -translate-x-1/2 items-center justify-center rounded-full border border-[#E47745]/30 bg-gradient-to-br from-[#F4C0A5] to-[#E47745] shadow-[0_0_35px_rgba(228,119,69,0.25)]"
            >
              <ShieldCheck size={53} strokeWidth={1.5} className="text-white" />
            </motion.div>

            <div className="absolute -right-6 top-[70px] rounded-xl border border-[#E47745]/40 bg-white p-2.5 shadow-lg dark:border-[#E47745]/30 dark:bg-[#252331]">
              <Check size={21} className="text-[#E47745]" />
            </div>
          </>
        )}
      </div>

      {/* Chamber base */}
      <div className="absolute bottom-[20px] left-1/2 h-7 w-[205px] -translate-x-1/2 rounded-[50%] border border-white bg-gradient-to-b from-white to-[#D6C9FA] shadow-[0_12px_25px_rgba(109,86,210,0.12)] dark:border-white/10 dark:from-[#292638] dark:to-[#1D1C29]">
        <div className="absolute inset-x-10 top-1 h-1 rounded-full bg-white dark:bg-white/15" />
        <motion.div
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className={`absolute bottom-1 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full ${
            isPurple ? 'bg-[#6D56D2]' : 'bg-[#E47745]'
          }`}
        />
      </div>

      {/* Number marker */}
      <div className="absolute bottom-0 left-1/2 z-10 flex h-10 w-16 -translate-x-1/2 items-center justify-center rounded-xl border border-[#DCD5ED] bg-white text-sm font-extrabold tracking-widest text-[#6D56D2] shadow-[0_8px_20px_rgba(32,35,43,0.08)] dark:border-[#454052] dark:bg-[#252331] dark:text-[#BBAAFF]">
        {stages[index].number}
      </div>
    </div>
  )
}

function StageCard({ index }: { index: number }) {
  const stage = stages[index]
  const Icon = stage.icon
  const isPurple = stage.color === 'purple'

  return (
    <motion.article
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.12 }}
      className="group relative"
    >
      <ChamberVisual index={index} />

      <motion.div
        whileHover={{ y: -6 }}
        transition={{ duration: 0.25 }}
        className="relative mx-auto mt-5 max-w-[330px] rounded-[26px] border border-[#E4DFEC] bg-white/75 p-6 shadow-[0_12px_35px_rgba(32,35,43,0.045)] backdrop-blur-xl transition-all duration-300 group-hover:border-[#9A83FF]/50 group-hover:shadow-[0_20px_45px_rgba(109,86,210,0.11)] dark:border-[#363443] dark:bg-[#1B1A25]/85 dark:shadow-[0_12px_35px_rgba(0,0,0,0.18)]"
      >
        <div className="mb-5 flex items-center justify-between">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              isPurple
                ? 'bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#BBAAFF]'
                : 'bg-[#E47745]/10 text-[#E47745]'
            }`}
          >
            <Icon size={22} strokeWidth={1.8} />
          </div>

          <span
            className={`text-[10px] font-extrabold tracking-[0.16em] ${
              isPurple ? 'text-[#6D56D2] dark:text-[#BBAAFF]' : 'text-[#E47745]'
            }`}
          >
            {stage.detail}
          </span>
        </div>

        <h3 className="text-xl font-bold tracking-tight text-[#20232B] dark:text-[#F1F0F5]">
          {stage.title}
        </h3>

        <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#686D78] dark:text-[#A6A8B5]">
          {stage.description}
        </p>

        <div className="my-5 h-px bg-[#EAE6F0] dark:bg-[#363443]" />

        <div className="space-y-3">
          {stage.signals.map((signal, signalIndex) => (
            <div key={signal} className="flex items-center gap-2.5">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  isPurple
                    ? 'bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#BBAAFF]'
                    : 'bg-[#E47745]/10 text-[#E47745]'
                }`}
              >
                <Check size={11} strokeWidth={2.5} />
              </span>

              <span className="text-xs font-medium text-[#686D78] dark:text-[#A6A8B5]">
                {signal}
              </span>

              {signalIndex === 0 && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              )}
            </div>
          ))}
        </div>

        <div
          className={`mt-6 h-1 w-full overflow-hidden rounded-full ${
            isPurple ? 'bg-[#6D56D2]/10 dark:bg-[#9A83FF]/15' : 'bg-[#E47745]/10'
          }`}
        >
          <motion.div
            initial={{ width: '0%' }}
            whileInView={{ width: '100%' }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.4 + index * 0.12 }}
            className={`h-full rounded-full ${
              isPurple ? 'bg-[#6D56D2] dark:bg-[#9A83FF]' : 'bg-[#E47745]'
            }`}
          />
        </div>
      </motion.div>
    </motion.article>
  )
}

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative isolate overflow-hidden bg-[#F5F3ED] px-5 py-16 text-[#20232B] dark:bg-[#11131A] dark:text-[#F1F0F5] sm:px-8 lg:py-20"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-40 h-[450px] w-[450px] rounded-full bg-[#9A83FF]/[0.09] blur-[130px] dark:bg-[#9A83FF]/[0.12]" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-[400px] w-[400px] rounded-full bg-[#E47745]/[0.07] blur-[130px] dark:bg-[#E47745]/[0.09]" />

      <div className="relative mx-auto max-w-[1440px]">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-10 max-w-4xl text-center lg:mb-12"
        >
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#DCD5ED] bg-white/70 px-5 py-2.5 dark:border-[#363443] dark:bg-[#1B1A25]/80">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6D56D2]/40 dark:bg-[#9A83FF]/50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
            </span>

            <span className="text-[10px] font-extrabold tracking-[0.2em] text-[#686D78] dark:text-[#C0C4D0]">
              THE AGENTPIT PROCESS
            </span>
          </div>

          <h2 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.055em] text-[#20232B] dark:text-[#F1F0F5] sm:text-5xl md:text-6xl lg:text-7xl">
            Every agent gets
            <br className="hidden sm:block" /> a chance to{' '}
            <span className="relative inline-block text-[#6D56D2] dark:text-[#9A83FF]">
              prove itself.
              <span className="absolute -bottom-2 left-0 h-1.5 w-full -rotate-2 rounded-full bg-[#E47745]" />
            </span>
          </h2>

          <p className="mx-auto mt-8 max-w-2xl text-base leading-7 text-[#686D78] dark:text-[#A6A8B5] sm:text-lg">
            Before an autonomous agent handles real payments, put its decisions
            through a controlled environment built to challenge them.
          </p>
        </motion.div>

        {/* Connected process */}
        <div className="relative">
          {/* Continuous energy track */}
          <div className="pointer-events-none absolute left-[11%] right-[11%] top-[43%] z-0 hidden h-[3px] rounded-full bg-gradient-to-r from-[#6D56D2]/20 via-[#9A83FF]/70 to-[#E47745]/30 dark:from-[#6D56D2]/30 dark:via-[#9A83FF]/80 dark:to-[#E47745]/40 lg:block">
            <motion.div
              animate={{ x: ['-5%', '105%'] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute top-1/2 h-3 w-16 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#9A83FF] to-transparent blur-[2px]"
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-14 lg:grid-cols-4 lg:gap-5">
            {stages.map((stage, index) => (
              <StageCard key={stage.number} index={index} />
            ))}
          </div>
        </div>

        {/* Closing statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 flex justify-center lg:mt-14"
        >
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#DCD5ED] bg-white/75 px-6 py-4 shadow-[0_8px_30px_rgba(109,86,210,0.06)] dark:border-[#363443] dark:bg-[#1B1A25]/80 dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
            <CircleDollarSign size={19} className="text-[#6D56D2] dark:text-[#9A83FF]" />
            <span className="text-[10px] font-extrabold tracking-[0.14em] text-[#20232B] dark:text-[#F1F0F5] sm:text-xs">
              SIMULATE THE RISK. VERIFY THE BEHAVIOR.
            </span>
            <Zap size={18} className="fill-[#E47745] text-[#E47745]" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HowItWorks