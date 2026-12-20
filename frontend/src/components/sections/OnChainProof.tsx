import { motion } from 'motion/react'
import { ArrowUpRight, ShieldCheck, Terminal } from 'lucide-react'

const EXPLORER = 'https://stellar.expert/explorer/testnet/tx/'

const proofs = [
  {
    label: 'Evidence anchor',
    note: 'SHA-256 of a report stored as the transaction memo',
    hash: '417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb',
  },
  {
    label: 'Production evaluation',
    note: 'C-01, 5.00 testnet USDC, live server',
    hash: 'd80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba',
  },
  {
    label: 'Webhook agent',
    note: 'Bring-your-own agent, C-01 payment',
    hash: '22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e',
  },
  {
    label: 'LLM starter agent',
    note: 'C-01 payment decided by the starter LLM agent',
    hash: '619aebaf47f69afcf7d799e6a91e27639090927610d869d8695a3415776331ef',
  },
]

const short = (hash: string) => `${hash.slice(0, 10)}…${hash.slice(-8)}`

function OnChainProof() {
  return (
    <section
      id="proof"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-16 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-20"
    >
      <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-[#6D56D2]/[0.05] blur-[120px] dark:bg-[#9A83FF]/[0.09]" />

      <div className="relative mx-auto max-w-[1320px]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end"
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
            Real payments and report anchors from live runs. Every link opens
            the transaction on stellar.expert.
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="grid gap-3 sm:grid-cols-2">
            {proofs.map((proof, index) => (
              <motion.a
                key={proof.hash}
                href={`${EXPLORER}${proof.hash}`}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="group rounded-2xl border border-[#E5E1D8] bg-white/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#6D56D2]/40 hover:shadow-[0_16px_40px_rgba(109,86,210,0.1)] dark:border-[#363A49] dark:bg-[#1B1E28]/70 dark:hover:border-[#9A83FF]/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold">{proof.label}</p>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[#6D56D2] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-[#9A83FF]"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-[#686D78] dark:text-[#A6A8B5]">
                  {proof.note}
                </p>
                <p className="mt-4 font-mono text-[11px] text-[#6D56D2] dark:text-[#BBAAFF]">
                  {short(proof.hash)}
                </p>
              </motion.a>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="rounded-2xl bg-[#17151F] p-6 text-white shadow-[0_24px_70px_rgba(32,35,43,0.15)]"
          >
            <div className="flex items-center gap-2.5 text-[#BBAAFF]">
              <ShieldCheck size={18} />
              <span className="text-[10px] font-extrabold tracking-[0.16em]">
                VERIFY A REPORT YOURSELF
              </span>
            </div>
            <p className="mt-4 text-xs leading-6 text-white/55">
              Each report is frozen, hashed with SHA-256 and anchored on
              Stellar. Recompute the hash and compare it to the memo.
            </p>
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-4">
              <Terminal size={16} className="mt-0.5 shrink-0 text-white/45" />
              <code className="break-all font-mono text-[11px] leading-5 text-white/85">
                python backend/scripts/verify_evidence.py run_02ac8ab9f0ef
              </code>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-white/40">
              Or open any report in the app and use "Verify hash in browser".
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default OnChainProof