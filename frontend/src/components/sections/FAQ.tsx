
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, ArrowUpRight, MessageCircle } from 'lucide-react'

const questions = [
  {
    number: '01',
    category: 'THE PLATFORM',
    question: 'What exactly is AgentPit?',
    answer:
      'AgentPit is a testing arena for autonomous payment agents. It gives developers a controlled environment to configure agent permissions, simulate payment scenarios, and identify risky behaviour before deployment.',
  },
  {
    number: '02',
    category: 'WHY IT MATTERS',
    question: 'Why do AI payment agents need testing?',
    answer:
      'An autonomous agent can make decisions that affect real financial assets. Testing helps uncover unexpected behaviour, excessive spending, unauthorized actions, and policy violations before those decisions create real-world consequences.',
  },
  {
    number: '03',
    category: 'THE PROCESS',
    question: 'How does AgentPit test an agent?',
    answer:
      'You configure an agent, define its operating boundaries, and expose it to controlled transaction scenarios. AgentPit evaluates how it responds and helps you understand whether its decisions follow the rules you established.',
  },
  {
    number: '04',
    category: 'CONFIGURATION',
    question: 'What kind of rules can I configure?',
    answer:
      'You can define boundaries such as spending limits, permitted actions, transaction permissions, and destination restrictions. These rules establish what your agent should and should not be allowed to do.',
  },
  {
    number: '05',
    category: 'RISK & SECURITY',
    question: 'What happens when an agent violates a policy?',
    answer:
      'A policy violation is surfaced as a risk that can be reviewed. This helps developers understand what happened, why the action crossed a defined boundary, and what needs to change before the agent is trusted.',
  },
  {
    number: '06',
    category: 'PAYMENTS',
    question: 'Does AgentPit use real money?',
    answer:
      'AgentPit is designed around controlled testing before real funds are involved. Its purpose is to evaluate agent behaviour in a testing environment rather than encourage developers to experiment with live funds.',
  },
  {
    number: '07',
    category: 'STELLAR',
    question: 'Why is AgentPit built around Stellar?',
    answer:
      'Stellar provides the payment infrastructure behind the project. AgentPit explores how autonomous agents can interact with payment systems while keeping permissions, transaction behaviour, and safety in focus.',
  },
  {
    number: '08',
    category: 'READINESS',
    question: 'How do I know when my agent is ready?',
    answer:
      'Review the results of your simulations, check for unresolved policy violations, and evaluate whether the agent consistently respects its configured boundaries. Passing tests provides evidence of readiness, not a guarantee of perfect behaviour.',
  },
]

function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState<string | null>('01')

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-8 lg:py-32"
    >
      <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-[#6D56D2]/[0.045] blur-[110px] dark:bg-[#9A83FF]/[0.09]" />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mb-16 grid gap-8 lg:mb-20 lg:grid-cols-[1fr_0.65fr] lg:items-end"
        >
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#A6A8B5]">
                The knowledge desk / 08 questions
              </span>
            </div>

            <h2 className="max-w-[780px] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-[#20232B] dark:text-white sm:text-6xl lg:text-[82px]">
              Before you
              <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
                enter the arena.
              </span>
            </h2>
          </div>

          <div className="max-w-[390px] lg:justify-self-end lg:pb-2">
            <p className="text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0] sm:text-base">
              A few things worth knowing about AgentPit, autonomous payment
              agents, and the importance of testing before deployment.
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
        <div className="grid gap-12 lg:grid-cols-[250px_1fr] lg:gap-20">
          {/* Side index */}
          <motion.aside
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="hidden lg:block"
          >
            <div className="sticky top-32">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
                On this page
              </span>

              <div className="mt-6 space-y-3">
                {questions.map((item) => {
                  const isActive = activeQuestion === item.number

                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() =>
                        setActiveQuestion(isActive ? null : item.number)
                      }
                      className="group flex w-full items-center gap-3 text-left"
                    >
                      <span
                        className={`text-[10px] font-semibold tabular-nums transition-colors ${
                          isActive
                            ? 'text-[#6D56D2] dark:text-[#9A83FF]'
                            : 'text-[#686D78]/50 dark:text-[#A6A8B5]/50'
                        }`}
                      >
                        {item.number}
                      </span>

                      <span
                        className={`h-px transition-all duration-300 ${
                          isActive
                            ? 'w-8 bg-[#6D56D2] dark:bg-[#9A83FF]'
                            : 'w-4 bg-[#20232B]/15 group-hover:w-7 group-hover:bg-[#6D56D2] dark:bg-white/15 dark:group-hover:bg-[#9A83FF]'
                        }`}
                      />

                      <span
                        className={`text-xs transition-colors ${
                          isActive
                            ? 'font-semibold text-[#20232B] dark:text-white'
                            : 'text-[#686D78] group-hover:text-[#20232B] dark:text-[#A6A8B5] dark:group-hover:text-white'
                        }`}
                      >
                        {item.category}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-12 border-t border-[#20232B]/10 pt-5 dark:border-[#363A49]">
                <div className="flex items-center gap-2 text-[#686D78] dark:text-[#A6A8B5]">
                  <MessageCircle size={15} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Need more clarity?
                  </span>
                </div>
                <p className="mt-3 text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
                  Explore the platform to understand how the testing process
                  fits together.
                </p>
              </div>
            </div>
          </motion.aside>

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
                    className="group flex w-full items-center gap-4 px-3 py-6 text-left sm:gap-7 sm:px-5 sm:py-7"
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
          className="mt-16 flex flex-col gap-4 border-t border-[#20232B]/10 pt-6 dark:border-[#363A49] sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
            End of questions / Start of testing
          </span>

          <a
            href="#challenges"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2] dark:text-white dark:hover:text-[#9A83FF]"
          >
            Explore the challenge arena
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ
