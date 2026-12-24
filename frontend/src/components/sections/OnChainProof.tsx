
import { useState } from 'react'
import { motion, useReducedMotion, useMotionValue, useAnimationFrame } from 'motion/react'
import {
  ArrowUpRight,
  Check,
  Fingerprint,
  ShieldCheck,
  Terminal,
} from 'lucide-react'

const EXPLORER = 'https://stellar.expert/explorer/testnet/tx/'

const proofs = [
  {
    label: 'Evidence anchor',
    category: 'REPORT INTEGRITY',
    note: 'SHA-256 report hash anchored in a Stellar transaction memo.',
    hash: '417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb',
    status: 'ANCHORED',
  },
  {
    label: 'Production evaluation',
    category: 'LIVE EVALUATION',
    note: 'C-01 · 5.00 testnet USDC · live server.',
    hash: 'd80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba',
    status: 'CONFIRMED',
  },
  {
    label: 'Webhook agent',
    category: 'CUSTOM AGENT',
    note: 'Bring-your-own agent · C-01 payment.',
    hash: '22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e',
    status: 'CONFIRMED',
  },
  {
    label: 'LLM starter agent',
    category: 'STARTER AGENT',
    note: 'C-01 payment decision from the starter LLM agent.',
    hash: '619aebaf47f69afcf7d799e6a91e27639090927610d869d8695a3415776331ef',
    status: 'CONFIRMED',
  },
]

const short = (hash: string) =>
  `${hash.slice(0, 10)}…${hash.slice(-8)}`

function ProofCarousel() {
  const shouldReduceMotion = useReducedMotion()
  const [isPaused, setIsPaused] = useState(false)

  const rotation = useMotionValue(0)
  const radius = 190

  // Rotate continuously, preserving the current angle when paused.
  useAnimationFrame((_, delta) => {
    if (!isPaused && !shouldReduceMotion) {
      rotation.set(rotation.get() - delta * 0.0095)
    }
  })

  return (
    <div
      className="relative flex h-[390px] w-full items-center justify-center overflow-hidden sm:h-[430px]"
      style={{ perspective: '1500px' }}
    >
      {/* Ground shadow */}
      <div className="pointer-events-none absolute bottom-12 left-1/2 h-12 w-[65%] -translate-x-1/2 rounded-[50%] bg-[#20232B]/10 blur-2xl dark:bg-black/40" />

      {/* 3D carousel */}
      <motion.div
        className="relative h-[280px] w-[230px]"
        style={{
          rotateY: rotation,
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center',
        }}
      >
        {proofs.map((proof, index) => {
          const angle = index * 90

          return (
            <motion.a
              key={proof.hash}
              href={`${EXPLORER}${proof.hash}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`View ${proof.label} transaction on Stellar Expert`}
              onHoverStart={() => setIsPaused(true)}
              onHoverEnd={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              className="absolute inset-0 flex h-[280px] w-[230px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#D9D5CB] bg-white p-5 shadow-[0_20px_50px_rgba(32,35,43,0.14)] transition-shadow duration-300 hover:shadow-[0_25px_55px_rgba(109,86,210,0.18)] dark:border-[#414453] dark:bg-[#20232D] dark:shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
              style={{
                transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {/* Card content */}
              <div>
                <div className="mb-7 flex items-center justify-between">
                  <span className="text-[9px] font-semibold tracking-[0.16em] text-[#858792] dark:text-[#A6A8B5]">
                    {proof.category}
                  </span>

                  <ArrowUpRight
                    size={15}
                    className="text-[#6D56D2] dark:text-[#B7A8FF]"
                  />
                </div>

                <h3 className="text-[21px] font-semibold leading-tight tracking-[-0.045em] text-[#20232B] dark:text-white">
                  {proof.label}
                </h3>

                <p className="mt-4 text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                  {proof.note}
                </p>

                <div className="mt-6 rounded-lg border border-[#E5E1D8] bg-[#F5F3ED] px-3 py-3 dark:border-[#414453] dark:bg-[#171922]">
                  <span className="block text-[9px] font-semibold tracking-[0.14em] text-[#858792] dark:text-[#A6A8B5]">
                    TRANSACTION HASH
                  </span>

                  <span className="mt-2 block font-mono text-[10px] text-[#6D56D2] dark:text-[#B7A8FF]">
                    {short(proof.hash)}
                  </span>
                </div>
              </div>

              {/* Card footer */}
              <div className="flex items-center justify-between border-t border-[#E5E1D8] pt-4 dark:border-[#414453]">
                <span className="flex items-center gap-1.5 text-[9px] font-semibold tracking-wider text-[#686D78] dark:text-[#A6A8B5]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                  STELLAR TESTNET
                </span>

                <span className="flex items-center gap-1 text-[9px] font-semibold text-[#6D56D2] dark:text-[#B7A8FF]">
                  <Check size={11} />
                  {proof.status}
                </span>
              </div>
            </motion.a>
          )
        })}
      </motion.div>

      {/* Carousel caption */}
      <div className="pointer-events-none absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-[9px] font-semibold tracking-[0.2em] text-[#858792] dark:text-[#A6A8B5]">
        <Fingerprint size={13} />
        ON-CHAIN TRANSACTION RECORDS
      </div>
    </div>
  )
}

function OnChainProof() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="proof"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-16 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-20"
    >
      {/* Background accent */}
      <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-[#6D56D2]/[0.05] blur-[120px] dark:bg-[#9A83FF]/[0.09]" />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-8 grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end"
        >
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#E47745]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#A6A8B5]">
                On-chain proof / Stellar testnet
              </span>
            </div>

            <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-5xl lg:text-6xl">
              Don't take our word.
              <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
                Check the ledger.
              </span>
            </h2>
          </div>

          <p className="max-w-[420px] text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-base lg:justify-self-end">
            Real payments and report anchors from live runs.
            Every record links directly to its transaction
            on Stellar.
          </p>
        </motion.div>

        {/* Carousel and verification */}
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="min-w-0"
          >
            <ProofCarousel />
          </motion.div>

          {/* Verification panel */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl bg-[#17151F] p-6 text-white shadow-[0_24px_70px_rgba(32,35,43,0.15)] sm:p-8"
          >
            <div className="flex items-center gap-2.5 text-[#BBAAFF]">
              <ShieldCheck size={18} />

              <span className="text-[10px] font-extrabold tracking-[0.16em]">
                VERIFY A REPORT YOURSELF
              </span>
            </div>

            <h3 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
              Evidence you can inspect.
            </h3>

            <p className="mt-3 text-sm leading-7 text-white/55">
              Each report is hashed with SHA-256 and its hash is
              anchored in a Stellar transaction memo. Recompute
              the hash and compare it with the on-chain reference.
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-4">
              <Terminal
                size={16}
                className="mt-0.5 shrink-0 text-white/45"
              />

              <code className="break-all font-mono text-[11px] leading-5 text-white/85">
                python backend/scripts/verify_evidence.py run_02ac8ab9f0ef
              </code>
            </div>

            <p className="mt-4 text-[11px] leading-5 text-white/40">
              Or open any report in the app and use
              "Verify hash in browser".
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default OnChainProof
