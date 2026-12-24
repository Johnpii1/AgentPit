import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Fingerprint,
  SlidersHorizontal,
  Workflow,
  ShieldCheck,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    label: 'CONNECT',
    title: 'Connect your agent.',
    description:
      'Bring an existing payment agent or start with a built-in starter.',
    icon: Fingerprint,
  },
  {
    number: '02',
    label: 'CONFIGURE',
    title: 'Define its limits.',
    description:
      'Set spending rules, approved recipients, and payment permissions.',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    label: 'TEST',
    title: 'Challenge its decisions.',
    description:
      'Run controlled scenarios against real payment policies.',
    icon: Workflow,
  },
  {
    number: '04',
    label: 'VERIFY',
    title: 'Review the evidence.',
    description:
      'Inspect results and verify the integrity of the evaluation report.',
    icon: ShieldCheck,
  },
]

export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="how-it-works"
      className="
        relative overflow-hidden py-20 sm:py-24
        bg-[#F5F3ED] text-[#20232B]
        dark:bg-[#11131A] dark:text-[#F5F3ED]
        transition-colors duration-300
      "
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <motion.div
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 14 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-7 bg-[#6D56D2] dark:bg-[#9A83FF]" />

              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#6D56D2] dark:text-[#B7A8FF]">
                HOW AGENTPIT WORKS
              </span>
            </div>

            <h2 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[56px]">
              Trust is earned.
              <br />
              <span className="text-[#8B8D94] dark:text-[#858995]">
                Not assumed.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#686D78] dark:text-[#A5A8B3]">
            A simple process to evaluate payment agents before
            trusting their decisions with financial operations.
          </p>
        </motion.div>

        {/* Process */}
        <div className="relative">
          {/* Connecting line */}
          <div
            className="
              absolute left-[5%] right-[5%] top-[23px]
              hidden h-px lg:block
              bg-[#D9D5CB] dark:bg-[#343743]
            "
          />

          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <motion.article
                  key={step.number}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 16 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                  }}
                  className="group relative"
                >
                  {/* Number */}
                  <div
                    className="
                      relative z-10 mb-8 flex h-[46px] w-[46px]
                      items-center justify-center rounded-full
                      border text-xs font-semibold
                      border-[#D9D5CB] bg-[#F5F3ED] text-[#6D56D2]
                      dark:border-[#343743] dark:bg-[#11131A]
                      dark:text-[#B7A8FF]
                      transition-colors duration-300
                      group-hover:border-[#6D56D2]
                      dark:group-hover:border-[#9A83FF]
                    "
                  >
                    {step.number}
                  </div>

                  {/* Icon and label */}
                  <div className="mb-5 flex items-center gap-3">
                    <div
                      className="
                        flex h-9 w-9 items-center justify-center
                        rounded-lg border
                        border-[#D9D5CB] bg-white
                        dark:border-[#343743] dark:bg-[#1B1E28]
                        transition-colors duration-300
                      "
                    >
                      <Icon
                        size={16}
                        strokeWidth={1.7}
                        className="text-[#6D56D2] dark:text-[#B7A8FF]"
                      />
                    </div>

                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#858792] dark:text-[#969AA8]">
                      {step.label}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold tracking-[-0.025em] text-[#20232B] dark:text-[#F5F3ED]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-[260px] text-sm leading-6 text-[#686D78] dark:text-[#A5A8B3]">
                    {step.description}
                  </p>
                </motion.article>
              )
            })}
          </div>
        </div>

        {/* Bottom statement */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="
            mt-16 flex flex-col gap-4 border-t pt-7
            border-[#D9D5CB] dark:border-[#343743]
            sm:flex-row sm:items-center sm:justify-between
          "
        >
          <p className="text-sm font-medium text-[#686D78] dark:text-[#A5A8B3]">
            Test before you trust.
          </p>

          <Link
            to="/dashboard"
            className="
              group inline-flex items-center gap-2
              text-sm font-semibold
              text-[#6D56D2] hover:text-[#5B45BD]
              dark:text-[#B7A8FF] dark:hover:text-[#D1C7FF]
              transition-colors
            "
          >
            Explore AgentPit

            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}