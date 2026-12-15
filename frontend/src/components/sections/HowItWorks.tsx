
import { motion } from 'motion/react'
import {
  Bot,
  ShieldCheck,
  SlidersHorizontal,
  Activity,
  Rocket,
  Check,
  ArrowUpRight,
  Zap,
} from 'lucide-react'

const stages = [
  {
    number: '01',
    title: 'Build your agent',
    description:
      'Connect your autonomous agent and define the actions it should perform.',
    color: 'purple',
    icon: Bot,
  },
  {
    number: '02',
    title: 'Set the conditions',
    description:
      'Configure spending limits, permissions, destinations and transaction rules.',
    color: 'orange',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    title: 'Run simulations',
    description:
      'Test your agent against realistic payment scenarios and edge cases.',
    color: 'purple',
    icon: Activity,
  },
  {
    number: '04',
    title: 'Review and deploy',
    description:
      'Inspect the results, identify risks and deploy with greater confidence.',
    color: 'orange',
    icon: Rocket,
  },
]

function Chamber({ index }: { index: number }) {
  return (
    <div className="relative mx-auto h-[260px] w-full max-w-[280px]">
      {/* Ambient glow */}
      <div
        className={`absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[55px] ${
          index % 2 === 0 ? 'bg-[#9A83FF]/30' : 'bg-[#E47745]/25'
        }`}
      />

      {/* Orbit */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        className="absolute left-1/2 top-[47%] h-[185px] w-[185px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#8C70F5]/40"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 rounded-full bg-[#E47745] shadow-[0_0_15px_#E47745]" />
      </motion.div>

      {/* Glass chamber */}
      <div className="absolute left-1/2 top-[43%] h-[175px] w-[165px] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-0 rounded-[48%_48%_25%_25%] border border-[#8E76E9]/60 bg-gradient-to-br from-white/90 via-[#C9B9FF]/25 to-[#8D6EF0]/20 shadow-[inset_0_0_25px_rgba(125,90,240,0.15),0_15px_45px_rgba(109,86,210,0.15)] backdrop-blur-sm" />

        <div className="absolute inset-x-4 top-2 h-5 rounded-full border border-[#9A83FF]/60 bg-white/70 shadow-[0_0_15px_rgba(109,86,210,0.25)]" />

        <div className="absolute bottom-5 left-1/2 h-10 w-[125px] -translate-x-1/2 rounded-full border border-[#8B6DE8]/60 bg-gradient-to-b from-[#DCD1FF] to-[#8F70ED] shadow-[0_0_20px_rgba(109,86,210,0.3)]" />

        {/* Chamber contents */}
        {index === 0 && (
          <>
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute left-1/2 top-[35px] flex h-[88px] w-[82px] -translate-x-1/2 flex-col items-center justify-center rounded-[28px] border border-[#9B82FF] bg-gradient-to-br from-[#28213D] to-[#100D1D] shadow-[0_0_25px_rgba(109,86,210,0.45)]"
            >
              <div className="flex gap-3">
                <span className="h-3 w-3 rounded-full bg-[#A68AFF] shadow-[0_0_10px_#A68AFF]" />
                <span className="h-3 w-3 rounded-full bg-[#A68AFF] shadow-[0_0_10px_#A68AFF]" />
              </div>
              <div className="mt-3 h-1.5 w-9 rounded-full bg-[#9A83FF]" />
            </motion.div>
            <div className="absolute -left-5 top-[65px] rounded-lg border border-[#9A83FF]/60 bg-white/90 p-2 shadow-lg">
              <Bot size={22} className="text-[#6D56D2]" />
            </div>
          </>
        )}

        {index === 1 && (
          <>
            <div className="absolute left-1/2 top-[32px] w-[115px] -translate-x-1/2 rounded-xl border border-[#9A83FF]/40 bg-white/90 p-3 shadow-lg">
              {['Spending limits', 'Permissions', 'Destinations', 'Rules'].map(
                (item) => (
                  <div key={item} className="mb-2 flex items-center gap-2 last:mb-0">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#6D56D2] text-white">
                      <Check size={11} />
                    </span>
                    <span className="text-[9px] font-semibold text-[#20232B]">
                      {item}
                    </span>
                  </div>
                ),
              )}
            </div>
            <div className="absolute -right-5 top-[65px] rounded-xl border border-[#E47745]/40 bg-white p-2 shadow-lg">
              <ShieldCheck size={28} className="text-[#E47745]" />
            </div>
          </>
        )}

        {index === 2 && (
          <>
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute left-1/2 top-[40px] flex h-[80px] w-[110px] -translate-x-1/2 items-center justify-center rounded-xl border border-[#9A83FF]/60 bg-white/80 shadow-lg"
            >
              <div className="flex h-12 items-end gap-2">
                {[22, 35, 28, 45].map((height, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [height, height - 10, height] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                    style={{ height }}
                    className="w-3 rounded-t bg-gradient-to-t from-[#6D56D2] to-[#B5A1FF]"
                  />
                ))}
              </div>
            </motion.div>
            <div className="absolute bottom-[52px] left-1/2 h-3 w-16 -translate-x-1/2 rounded-full bg-[#E47745] shadow-[0_0_20px_#E47745]" />
          </>
        )}

        {index === 3 && (
          <>
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute left-1/2 top-[35px] flex h-[90px] w-[90px] -translate-x-1/2 items-center justify-center rounded-full border border-[#9A83FF]/50 bg-gradient-to-br from-[#BCA8FF] to-[#6D56D2] shadow-[0_0_35px_rgba(109,86,210,0.45)]"
            >
              <ShieldCheck size={55} strokeWidth={1.5} className="text-white" />
            </motion.div>
            <div className="absolute -right-4 top-[75px] rounded-full border border-[#E47745]/50 bg-white p-2 shadow-lg">
              <Check size={20} className="text-[#E47745]" />
            </div>
          </>
        )}
      </div>

      {/* Chamber base */}
      <div className="absolute bottom-[20px] left-1/2 h-7 w-[205px] -translate-x-1/2 rounded-[50%] border border-[#9A83FF]/60 bg-gradient-to-b from-[#DCD2FF] to-[#8D70E8] shadow-[0_10px_20px_rgba(109,86,210,0.2)]">
        <div className="absolute inset-x-8 top-1 h-1 rounded-full bg-white/80" />
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`absolute bottom-1 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full ${
            index % 2 === 0 ? 'bg-[#6D56D2]' : 'bg-[#E47745]'
          }`}
        />
      </div>

      {/* Stage number */}
      <div className="absolute bottom-0 left-1/2 z-10 flex h-10 w-16 -translate-x-1/2 items-center justify-center rounded-xl border border-[#9A83FF]/60 bg-white text-lg font-extrabold text-[#6D56D2] shadow-lg">
        {stages[index].number}
      </div>
    </div>
  )
}

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="pointer-events-none absolute left-1/2 top-[30%] h-[450px] w-[900px] -translate-x-1/2 rounded-full bg-[#9A83FF]/[0.07] blur-[110px]" />

      <div className="relative mx-auto max-w-[1440px]">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-14 max-w-4xl text-center lg:mb-20"
        >
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#9A83FF]/50 bg-white/70 px-5 py-2.5 shadow-[0_5px_20px_rgba(109,86,210,0.08)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6D56D2] shadow-[0_0_12px_#6D56D2]" />
            <span className="text-xs font-extrabold tracking-[0.18em] text-[#20232B]">
              HOW IT WORKS
            </span>
          </div>

          <h2 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.055em] text-[#20232B] sm:text-5xl md:text-6xl lg:text-7xl">
            From first test to
            <br />
            deployment{' '}
            <span className="relative inline-block text-[#6D56D2]">
              confidence.
              <span className="absolute -bottom-2 left-0 h-1.5 w-full rotate-[-2deg] rounded-full bg-[#E47745]" />
            </span>
          </h2>

          <p className="mx-auto mt-8 max-w-2xl text-base leading-7 text-[#686D78] sm:text-lg">
            Four stages. One controlled environment. No real money at risk.
          </p>
        </motion.div>

        {/* Connected machinery */}
        <div className="relative">
          {/* Connecting pipes */}
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-[43%] z-0 hidden h-3 -translate-y-1/2 rounded-full border border-[#9A83FF]/40 bg-gradient-to-r from-[#9A83FF]/10 via-[#6D56D2]/30 to-[#E47745]/20 shadow-[0_0_18px_rgba(109,86,210,0.15)] lg:block">
            <motion.div
              animate={{ x: ['0%', '900%', '0%'] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
              className="absolute top-0 h-full w-10 rounded-full bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_12px_#9A83FF]"
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {stages.map((stage, index) => {
              const Icon = stage.icon

              return (
                <motion.div
                  key={stage.number}
                  initial={{ opacity: 0, y: 45 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.7,
                    delay: index * 0.15,
                  }}
                  className="group relative"
                >
                  <Chamber index={index} />

                  <motion.div
                    whileHover={{ y: -7 }}
                    transition={{ duration: 0.25 }}
                    className="relative mx-auto mt-5 max-w-[310px] overflow-hidden rounded-3xl border border-[#DCD5ED] bg-white/80 p-6 shadow-[0_12px_35px_rgba(32,35,43,0.06)] backdrop-blur-xl transition-shadow duration-300 group-hover:shadow-[0_20px_45px_rgba(109,86,210,0.14)]"
                  >
                    <div className="mb-5 flex items-center gap-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                          stage.color === 'purple'
                            ? 'bg-[#6D56D2]/10 text-[#6D56D2]'
                            : 'bg-[#E47745]/10 text-[#E47745]'
                        }`}
                      >
                        <Icon size={24} strokeWidth={2} />
                      </div>

                      <span
                        className={`text-xs font-extrabold tracking-[0.16em] ${
                          stage.color === 'purple'
                            ? 'text-[#6D56D2]'
                            : 'text-[#E47745]'
                        }`}
                      >
                        STAGE {stage.number}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold tracking-tight text-[#20232B]">
                      {stage.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[#686D78]">
                      {stage.description}
                    </p>

                    <div
                      className={`mt-6 h-1 w-20 rounded-full ${
                        stage.color === 'purple'
                          ? 'bg-[#6D56D2]'
                          : 'bg-[#E47745]'
                      }`}
                    />
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Closing statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 flex justify-center lg:mt-24"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#9A83FF]/50 bg-white/75 px-6 py-4 shadow-[0_8px_30px_rgba(109,86,210,0.08)]">
            <Zap size={20} className="fill-[#6D56D2] text-[#6D56D2]" />
            <span className="text-[11px] font-extrabold tracking-[0.13em] text-[#20232B] sm:text-xs">
              TEST FIRST. DEPLOY WITH CONFIDENCE.
            </span>
            <ArrowUpRight size={19} className="text-[#6D56D2]" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HowItWorks
