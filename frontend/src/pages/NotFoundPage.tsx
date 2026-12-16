import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Home, Terminal } from 'lucide-react'

function NotFoundPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F3ED] px-6 py-20 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D56D2]/[0.07] blur-[120px] dark:bg-[#9A83FF]/[0.12]" />

        <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(#686D78_1px,transparent_1px),linear-gradient(90deg,#686D78_1px,transparent_1px)] [background-size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] dark:opacity-[0.12] dark:[background-image:linear-gradient(#85899A_1px,transparent_1px),linear-gradient(90deg,#85899A_1px,transparent_1px)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-3xl text-center"
      >
        {/* Status */}
        <div className="mb-10 inline-flex items-center gap-2 rounded-full border border-[#6D56D2]/20 bg-white/70 px-4 py-2 dark:border-[#9A83FF]/25 dark:bg-[#1B1E28]/80">
          <span className="h-2 w-2 rounded-full bg-[#E47745]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#C0C4D0]">
            Route not found
          </span>
        </div>

        {/* 404 */}
        <div className="relative mb-6">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="select-none text-[clamp(120px,25vw,260px)] font-black leading-[0.8] tracking-[-0.1em] text-[#20232B] dark:text-white"
          >
            404
          </motion.h1>

          <div className="absolute -right-2 top-0 hidden h-16 w-16 items-center justify-center rounded-2xl border border-[#6D56D2]/20 bg-white shadow-xl shadow-[#20232B]/5 dark:border-[#363A49] dark:bg-[#1B1E28] dark:shadow-black/20 sm:flex">
            <Terminal size={27} className="text-[#6D56D2] dark:text-[#9A83FF]" />
          </div>
        </div>

        {/* Message */}
        <h2 className="mb-4 text-2xl font-bold tracking-tight text-[#20232B] dark:text-white sm:text-4xl">
          You've left the arena.
        </h2>

        <p className="mx-auto mb-10 max-w-md text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-base">
          The page you're looking for doesn't exist, may have moved, or
          is no longer available. Let's get you back on track.
        </p>

        {/* Actions */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/dashboard"
            className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#5B45BD] hover:shadow-xl hover:shadow-[#6D56D2]/20 sm:w-auto"
          >
            <Home size={17} />
            Back to Dashboard
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>

          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#20232B]/15 bg-white/60 px-7 py-4 text-sm font-bold text-[#20232B] transition-all duration-300 hover:-translate-y-1 hover:border-[#6D56D2]/40 hover:bg-white dark:border-white/15 dark:bg-[#1B1E28] dark:text-white dark:hover:border-[#9A83FF]/50 dark:hover:bg-[#252936] sm:w-auto"
          >
            <ArrowLeft size={16} />
            Return Home
          </Link>
        </div>

        {/* Footer detail */}
        <div className="mt-20 flex items-center justify-center gap-3">
          <div className="h-px w-10 bg-[#20232B]/15 dark:bg-white/15" />
          <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#686D78] dark:text-[#85899A]">
            AGENTPIT · SYSTEM RECOVERY
          </span>
          <div className="h-px w-10 bg-[#20232B]/15 dark:bg-white/15" />
        </div>
      </motion.div>
    </main>
  )
}

export default NotFoundPage