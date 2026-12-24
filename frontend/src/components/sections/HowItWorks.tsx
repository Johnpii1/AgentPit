
import { motion, useReducedMotion } from 'motion/react'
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
      className="relative overflow-hidden bg-[#F5F3ED] py-20 text-[#20232B] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-7 bg-[#6D56D2]" />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#6D56D2]">
                HOW AGENTPIT WORKS
              </span>
            </div>

            <h2 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[56px]">
              Trust is earned.
              <br />
              <span className="text-[#8B8D94]">Not assumed.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#686D78]">
            A simple process to evaluate payment agents before trusting
            their decisions with financial operations.
          </p>
        </motion.div>

        {/* Process */}
        <div className="relative">
          {/* Connecting line */}
          <div className="absolute left-[5%] right-[5%] top-[23px] hidden h-px bg-[#D9D5CB] lg:block" />

          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <motion.article
                  key={step.number}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, y: 16 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                  }}
                  className="relative"
                >
                  {/* Number */}
                  <div className="relative z-10 mb-8 flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#D9D5CB] bg-[#F5F3ED] text-xs font-semibold text-[#6D56D2] transition-all duration-300 group-hover:border-[#6D56D2]">
                    {step.number}
                  </div>

                  {/* Icon and label */}
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D5CB] bg-white">
                      <Icon size={16} strokeWidth={1.7} className="text-[#6D56D2]" />
                    </div>

                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#858792]">
                      {step.label}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold tracking-[-0.025em] text-[#20232B]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-[260px] text-sm leading-6 text-[#686D78]">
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
          className="mt-16 flex flex-col gap-4 border-t border-[#D9D5CB] pt-7 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm font-medium text-[#686D78]">
            Test before you trust.
          </p>

          <a
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#6D56D2] transition-colors hover:text-[#5B45BD]"
          >
            Explore AgentPit
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}
