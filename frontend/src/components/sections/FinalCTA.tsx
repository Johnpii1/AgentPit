import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, BookOpen, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

function FinalCTA() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="get-started"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 pb-16 pt-4 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:pb-20"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[28px] border border-[#D9D5CB] bg-white dark:border-[#363A49] dark:bg-[#1B1E28]"
      >
        {/* Subtle background accent */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_50%,rgba(109,86,210,0.09),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_85%_50%,rgba(154,131,255,0.10),transparent_55%)]" />

        <div className="relative grid items-center gap-8 px-7 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1fr_0.55fr] lg:gap-12 lg:px-14 lg:py-14">
          {/* Content */}
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
                Get started
              </span>
            </div>

            <h2 className="max-w-[650px] text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-5xl lg:text-[56px]">
              Test before
              <span className="text-[#6D56D2] dark:text-[#9A83FF]">
                {' '}you trust.
              </span>
            </h2>

            <p className="mt-4 max-w-[480px] text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-base sm:leading-7">
              Put your payment agent through the arena and get
              verifiable evidence of its behaviour on Stellar testnet.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#6D56D2] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5B45BD] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D56D2]"
              >
                Enter the arena

                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                to="/docs"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9D5CB] px-6 py-3.5 text-sm font-semibold text-[#20232B] transition-colors hover:border-[#6D56D2] hover:text-[#6D56D2] dark:border-[#414453] dark:text-white dark:hover:border-[#9A83FF] dark:hover:text-[#B7A8FF]"
              >
                <BookOpen size={16} />
                Read the docs
              </Link>
            </div>
          </div>

          {/* Compact verification visual */}
          <div
            aria-hidden="true"
            className="relative hidden h-[210px] items-center justify-center lg:flex"
          >
            {/* Outer orbit */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? { rotate: 0 }
                  : { rotate: 360 }
              }
              transition={{
                duration: 32,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute h-[200px] w-[200px] rounded-full border border-dashed border-[#6D56D2]/25 dark:border-[#9A83FF]/30"
            >
              <span className="absolute left-1/2 top-[-4px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#9A83FF]" />
            </motion.div>

            {/* Inner rings */}
            <div className="absolute h-[160px] w-[160px] rounded-full border border-[#6D56D2]/15 dark:border-[#9A83FF]/20" />

            <div className="absolute h-[120px] w-[120px] rounded-full border border-[#6D56D2]/20 bg-[#6D56D2]/[0.04] dark:border-[#9A83FF]/25" />

            {/* Center */}
            <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-[#6D56D2]/25 bg-white shadow-[0_12px_35px_rgba(109,86,210,0.12)] dark:border-[#9A83FF]/30 dark:bg-[#252936]">
              <ShieldCheck
                size={36}
                strokeWidth={1.4}
                className="text-[#6D56D2] dark:text-[#B7A8FF]"
              />
            </div>

            {/* Verification label */}
            <div className="absolute bottom-0 rounded-full border border-[#D9D5CB] bg-white px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#686D78] dark:border-[#414453] dark:bg-[#1B1E28] dark:text-[#B7A8FF]">
              Verifiable evidence
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default FinalCTA