import { motion } from 'motion/react'
import { ArrowUpRight, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

function FinalCTA() {
  return (
    <section
      id="get-started"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 pb-16 pt-4 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:pb-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[32px] bg-[#17151F] px-7 py-12 text-white shadow-[0_30px_90px_rgba(32,35,43,0.16)] sm:px-12 lg:px-16 lg:py-16"
      >
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#6D56D2]/30 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-28 h-96 w-96 rounded-full bg-[#E47745]/15 blur-[110px]" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
              Ready when your agent is
            </p>
            <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-5xl lg:text-6xl">
              Put your agent in the
              <span className="text-[#9A83FF]"> arena</span>
              <span className="text-[#E47745]">.</span>
            </h2>
            <p className="mt-5 max-w-[520px] text-sm leading-7 text-white/60 sm:text-base">
              Register an agent, run the six scenarios on Stellar testnet and
              get a scored, verifiable report. No wallet, no real funds.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <Link
              to="/dashboard"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#5B45BD]"
            >
              Enter the Arena
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
            <a
              href="https://github.com/Johnpii1/AgentPit#readme"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-4 text-sm font-semibold text-white/80 transition-colors hover:border-white/40 hover:text-white"
            >
              <BookOpen size={16} />
              Read the docs
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default FinalCTA