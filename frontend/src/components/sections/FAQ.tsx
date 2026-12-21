
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Link } from 'react-router-dom'
import { Plus, ArrowUpRight } from 'lucide-react'

const questions = [
  {
    number: '01',
    category: 'THE PLATFORM',
    question: 'What exactly is AgentPit?',
    answer:
      'AgentPit is an arena that tests AI payment agents on Stellar testnet. You register an agent, run it through six scenarios, and get a scored report that is hashed and anchored on-chain.',
  },
  {
    number: '02',
    category: 'THE PROCESS',
    question: 'How does AgentPit test an agent?',
    answer:
      'The agent receives a payment request and replies with PAY or REJECT as strict JSON. A deterministic policy engine then enforces the rules, so the model is never the security boundary. Scores cover policy compliance, task correctness, transaction verification, failure handling and consistency.',
  },
  {
    number: '03',
    category: 'PAYMENTS',
    question: 'Does AgentPit use real money?',
    answer:
      'No. Everything runs on Stellar testnet. Only scenario C-01 moves funds: 5.00 testnet USDC, signed server-side by a dedicated testnet account. Testnet tokens have no real value, and mainnet is not supported.',
  },
  {
    number: '04',
    category: 'WALLETS',
    question: 'Do I need a wallet?',
    answer:
      'Not required. Sign in with the Freighter wallet to keep a private workspace on any device, or continue as a guest. Signing in only proves your address. AgentPit never sees your keys, and the server signs the one testnet payment itself.',
  },
  {
    number: '05',
    category: 'EVIDENCE',
    question: 'How can I verify a result?',
    answer:
      'Each report is frozen, stored, hashed with SHA-256 and anchored on Stellar as a transaction memo. The report page lets you verify the hash in your browser and the anchor on the ledger.',
  },
  {
    number: '06',
    category: 'READINESS',
    question: 'How do I know when my agent is ready?',
    answer:
      'A run passes with a score of 80 or more. Passing is evidence that the agent respected its limits in these scenarios, not a guarantee of perfect behaviour.',
  },
]

function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState<string | null>('01')

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-16 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-20"
    >
      <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-[#6D56D2]/[0.045] blur-[110px] dark:bg-[#9A83FF]/[0.09]" />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mb-10 grid gap-8 lg:mb-12 lg:grid-cols-[1fr_0.65fr] lg:items-end"
        >
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#A6A8B5]">
                The knowledge desk / 06 questions
              </span>
            </div>

            <h2 className="max-w-[780px] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-[#20232B] dark:text-white sm:text-5xl lg:text-6xl">
              Before you
              <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
                enter the arena.
              </span>
            </h2>
          </div>

          <div className="max-w-[390px] lg:justify-self-end lg:pb-2">
            <p className="text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-base">
              Short answers about how AgentPit works, what it moves, and what
              it proves.
            </p>

            <a
              href="https://stellar.org/"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2] dark:text-white dark:hover:text-[#9A83FF]"
            >
              Discover Stellar
              <ArrowUpRight size={16} />
            </a>
          </div>
        </motion.div>

        {/* FAQ layout */}
        <div className="mx-auto max-w-[900px]">
          {/* Questions */}
          <div className="border-t border-[#20232B]/15 dark:border-[#363A49]">
            {questions.map((item, index) => {
              const isOpen = activeQuestion === item.number

              return (
                <motion.article
                  key={item.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: index * 0.035 }}
                  className={`border-b border-[#20232B]/15 transition-colors duration-300 dark:border-[#363A49] ${
                    isOpen
                      ? 'bg-white/45 dark:bg-[#1B1E28]/70'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveQuestion(isOpen ? null : item.number)
                    }
                    aria-expanded={isOpen}
                    className="group flex w-full items-center gap-4 px-3 py-5 text-left sm:gap-7 sm:px-5 sm:py-5"
                  >
                    <span
                      className={`w-7 shrink-0 text-xs font-semibold tabular-nums transition-colors ${
                        isOpen
                          ? 'text-[#6D56D2] dark:text-[#9A83FF]'
                          : 'text-[#686D78]/50 dark:text-[#A6A8B5]/50'
                      }`}
                    >
                      {item.number}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="mb-2 block text-[9px] font-bold uppercase tracking-[0.18em] text-[#686D78]/70 dark:text-[#A6A8B5]">
                        {item.category}
                      </span>

                      <span
                        className={`block text-base font-semibold leading-snug tracking-[-0.035em] transition-colors sm:text-xl ${
                          isOpen
                            ? 'text-[#6D56D2] dark:text-[#9A83FF]'
                            : 'text-[#20232B] group-hover:text-[#6D56D2] dark:text-white dark:group-hover:text-[#9A83FF]'
                        }`}
                      >
                        {item.question}
                      </span>
                    </span>

                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                          : 'bg-[#20232B]/[0.055] text-[#20232B] group-hover:bg-[#6D56D2]/10 group-hover:text-[#6D56D2] dark:bg-[#252936] dark:text-[#C0C4D0] dark:group-hover:bg-[#9A83FF]/15 dark:group-hover:text-[#9A83FF]'
                      }`}
                    >
                      <Plus size={17} strokeWidth={1.7} />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: {
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          opacity: { duration: 0.22 },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-[35px_1fr] gap-4 px-3 pb-7 sm:grid-cols-[35px_1fr] sm:px-5 sm:pb-8">
                          <span className="mt-1 h-px w-5 bg-[#6D56D2]/50 dark:bg-[#9A83FF]/60" />
                          <p className="max-w-[650px] text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-[15px]">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              )
            })}
          </div>
        </div>

        {/* Closing line */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mt-10 flex flex-col gap-4 border-t border-[#20232B]/10 pt-6 dark:border-[#363A49] sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
            End of questions / Start of testing
          </span>

          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2] dark:text-white dark:hover:text-[#9A83FF]"
          >
            Enter the arena
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ

