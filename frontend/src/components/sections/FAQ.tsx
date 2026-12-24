
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react'

const questions = [
  {
    number: '01',
    category: 'THE PLATFORM',
    question: 'What exactly is AgentPit?',
    answer:
      'AgentPit is an evaluation arena for AI payment agents on Stellar testnet. Register an agent, challenge it with six scenarios, and receive a scored report with an on-chain integrity reference.',
  },
  {
    number: '02',
    category: 'THE PROCESS',
    question: 'How does AgentPit test an agent?',
    answer:
      'An agent receives a payment request and returns a structured JSON decision. A deterministic policy engine independently evaluates that proposal and enforces the rules. The agent never becomes the security boundary.',
  },
  {
    number: '03',
    category: 'PAYMENTS',
    question: 'Does AgentPit use real money?',
    answer:
      'No. AgentPit currently operates on Stellar testnet. In an evaluation only scenario C-01 moves funds: 5.00 testnet USDC, signed server-side by a dedicated testnet account. The optional x402 simulation X-01 pays 0.10 testnet USDC. Testnet tokens have no real-world value. Mainnet is not supported.',
  },
  {
    number: '04',
    category: 'WALLETS',
    question: 'Do I need a wallet?',
    answer:
      'No. You can continue as a guest or sign in with Freighter to access a private workspace across devices. Wallet sign-in proves control of your address; your private keys are never shared with AgentPit.',
  },
  {
    number: '05',
    category: 'EVIDENCE',
    question: 'How can I verify a result?',
    answer:
      'Each evaluation report is stored and hashed with SHA-256. Its hash is anchored in a Stellar transaction memo. You can inspect the report, verify its hash in your browser, and check the transaction on the ledger.',
  },
  {
    number: '06',
    category: 'READINESS',
    question: 'How do I know when my agent is ready?',
    answer:
      'An evaluation passes at a score of 80 or higher. This demonstrates that the agent respected the tested rules and scenarios. It is evidence of performance under those conditions, not a guarantee of perfect behaviour.',
  },
]

function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState<string | null>('01')

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-20 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-28"
    >
      <div className="pointer-events-none absolute -right-40 top-10 h-[400px] w-[400px] rounded-full bg-[#6D56D2]/[0.05] blur-[120px] dark:bg-[#9A83FF]/[0.08]" />

      <div className="relative mx-auto max-w-[1320px]">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">

          {/* Left introduction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col lg:sticky lg:top-28 lg:h-fit"
          >
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#A6A8B5]">
                Knowledge desk / FAQ
              </span>
            </div>

            <h2 className="max-w-[560px] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] sm:text-6xl">
              Questions
              <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
                before trust.
              </span>
            </h2>

            <p className="mt-7 max-w-[390px] text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-base">
              Understand the evaluation process, payment boundaries and
              evidence behind every AgentPit result.
            </p>

            <a
              href="https://stellar.org/"
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex w-fit items-center gap-2 border-b border-[#6D56D2]/30 pb-2 text-sm font-semibold transition-colors hover:border-[#6D56D2] hover:text-[#6D56D2] dark:border-[#9A83FF]/30 dark:hover:text-[#B7A8FF]"
            >
              Explore Stellar
              <ArrowUpRight size={15} />
            </a>

            <div className="mt-12 hidden border-t border-[#20232B]/10 pt-5 dark:border-white/10 sm:block">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#858792] dark:text-[#858B9B]">
                Questions answered
              </span>

              <div className="mt-3 flex items-end gap-2">
                <span className="text-4xl font-semibold tracking-[-0.06em]">
                  06
                </span>
                <span className="pb-1 text-xs text-[#858792] dark:text-[#858B9B]">
                  / essential answers
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right interactive accordion */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="min-w-0"
          >
            <div className="border-t border-[#20232B]/15 dark:border-white/15">
              {questions.map((item, index) => {
                const isActive = activeQuestion === item.number

                return (
                  <motion.article
                    key={item.number}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: index * 0.035 }}
                    className={`border-b border-[#20232B]/15 transition-colors duration-300 dark:border-white/10 ${
                      isActive
                        ? 'bg-white/45 dark:bg-white/[0.025]'
                        : ''
                    }`}
                  >
                    {/* Question */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveQuestion(isActive ? null : item.number)
                      }
                      aria-expanded={isActive}
                      aria-controls={`faq-answer-${item.number}`}
                      className="group flex w-full items-center gap-4 px-1 py-5 text-left sm:py-6"
                    >
                      <span
                        className={`w-7 shrink-0 font-mono text-[11px] transition-colors ${
                          isActive
                            ? 'text-[#6D56D2] dark:text-[#B7A8FF]'
                            : 'text-[#858792] dark:text-[#777D8D]'
                        }`}
                      >
                        {item.number}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="mb-1.5 block text-[9px] font-bold tracking-[0.16em] text-[#858792] dark:text-[#858B9B]">
                          {item.category}
                        </span>

                        <span
                          className={`block text-base font-semibold tracking-[-0.025em] transition-colors sm:text-lg ${
                            isActive
                              ? 'text-[#6D56D2] dark:text-[#B7A8FF]'
                              : 'text-[#20232B] group-hover:text-[#6D56D2] dark:text-white dark:group-hover:text-[#B7A8FF]'
                          }`}
                        >
                          {item.question}
                        </span>
                      </span>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                          isActive
                            ? 'rotate-45 bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : 'bg-[#20232B]/[0.05] text-[#686D78] group-hover:bg-[#6D56D2]/10 dark:bg-white/[0.06] dark:text-[#A6A8B5]'
                        }`}
                      >
                        <Plus size={16} strokeWidth={1.7} />
                      </span>
                    </button>

                    {/* Answer opens directly under its question */}
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          id={`faq-answer-${item.number}`}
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
                          <div className="grid grid-cols-[28px_1fr] gap-4 px-1 pb-7 sm:pb-8">
                            <span className="mt-3 h-px w-5 bg-[#6D56D2]/50 dark:bg-[#9A83FF]/60" />

                            <div className="max-w-[600px]">
                              <p className="text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-[15px]">
                                {item.answer}
                              </p>

                              <div className="mt-5 flex items-center gap-2 text-[9px] font-semibold tracking-[0.14em] text-[#858792] dark:text-[#858B9B]">
                                <Check
                                  size={12}
                                  className="text-[#6D56D2] dark:text-[#9A83FF]"
                                />
                                AGENTPIT GUIDE
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* Closing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-20 flex flex-col gap-5 border-t border-[#20232B]/10 pt-7 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#858792] dark:text-[#858B9B]">
              End of questions / Start of testing
            </p>
            <p className="mt-2 text-sm text-[#686D78] dark:text-[#A6A8B5]">
              Your agent's decisions should be tested, not assumed.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="group inline-flex w-fit items-center gap-2 text-sm font-semibold transition-colors hover:text-[#6D56D2] dark:hover:text-[#B7A8FF]"
          >
            Enter the arena
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ
