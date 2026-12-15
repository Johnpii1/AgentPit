
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, ArrowUpRight } from 'lucide-react'

const questions = [
  {
    number: '01',
    question: 'What exactly is AgentPit?',
    answer:
      'AgentPit is a testing arena for autonomous payment agents. It gives developers a controlled environment to configure agent permissions, simulate payment scenarios, and identify risky behaviour before deployment.',
  },
  {
    number: '02',
    question: 'Why do AI payment agents need testing?',
    answer:
      'An autonomous agent can make decisions that affect real financial assets. Testing helps uncover unexpected behaviour, excessive spending, unauthorized actions, and policy violations before those decisions create real-world consequences.',
  },
  {
    number: '03',
    question: 'How does AgentPit test an agent?',
    answer:
      'You configure an agent, define its operating boundaries, and expose it to controlled transaction scenarios. AgentPit evaluates how it responds and helps you understand whether its decisions follow the rules you established.',
  },
  {
    number: '04',
    question: 'What kind of rules can I configure?',
    answer:
      'You can define boundaries such as spending limits, permitted actions, transaction permissions, and destination restrictions. These rules establish what your agent should and should not be allowed to do.',
  },
  {
    number: '05',
    question: 'What happens when an agent violates a policy?',
    answer:
      'A policy violation is surfaced as a risk that can be reviewed. This helps developers understand what happened, why the action crossed a defined boundary, and what needs to change before the agent is trusted.',
  },
  {
    number: '06',
    question: 'Does AgentPit use real money?',
    answer:
      'AgentPit is designed around controlled testing before real funds are involved. Its purpose is to evaluate agent behaviour in a testing environment rather than encourage developers to experiment with live funds.',
  },
  {
    number: '07',
    question: 'Why is AgentPit built around Stellar?',
    answer:
      'Stellar provides the payment infrastructure behind the project. AgentPit explores how autonomous agents can interact with payment systems while keeping permissions, transaction behaviour, and safety in focus.',
  },
  {
    number: '08',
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
      className="relative overflow-hidden bg-[#F5F3ED] px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">

          {/* Section introduction */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:sticky lg:top-32 lg:self-start"
          >
            <div className="mb-7 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#686D78]">
                Questions & answers
              </span>
            </div>

            <h2 className="max-w-[480px] text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#20232B] sm:text-5xl lg:text-6xl">
              Good questions.
              <span className="block text-[#6D56D2]">
                Clear answers.
              </span>
            </h2>

            <p className="mt-6 max-w-[370px] text-sm leading-7 text-[#686D78] sm:text-base">
              Everything you need to understand AgentPit, how it works,
              and why testing autonomous payment agents matters.
            </p>

            <motion.a
              href="https://stellar.org/"
              target="_blank"
              rel="noreferrer"
              whileHover={{ x: 5 }}
              className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2]"
            >
              Explore Stellar
              <ArrowUpRight size={17} />
            </motion.a>
          </motion.div>

          {/* Accordion */}
          <div className="border-t border-[#20232B]/15">
            {questions.map((item, index) => {
              const isOpen = activeQuestion === item.number

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.045,
                  }}
                  className="border-b border-[#20232B]/15"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveQuestion(isOpen ? null : item.number)
                    }
                    aria-expanded={isOpen}
                    className="group flex w-full items-center gap-5 py-6 text-left sm:py-7"
                  >
                    <span
                      className={`w-7 shrink-0 text-[11px] font-semibold tracking-wider transition-colors ${
                        isOpen ? 'text-[#6D56D2]' : 'text-[#686D78]/60'
                      }`}
                    >
                      {item.number}
                    </span>

                    <span
                      className={`flex-1 text-base font-semibold tracking-[-0.02em] transition-colors sm:text-lg ${
                        isOpen
                          ? 'text-[#6D56D2]'
                          : 'text-[#20232B] group-hover:text-[#6D56D2]'
                      }`}
                    >
                      {item.question}
                    </span>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 bg-[#6D56D2] text-white'
                          : 'bg-[#20232B]/[0.05] text-[#20232B] group-hover:bg-[#6D56D2]/10 group-hover:text-[#6D56D2]'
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
                          opacity: { duration: 0.25 },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pb-7 pl-12 pr-8 sm:pb-8 sm:pl-12">
                          <p className="max-w-[590px] text-sm leading-7 text-[#686D78]">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 flex flex-col gap-3 border-t border-[#20232B]/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#686D78]">
            Still curious?
          </span>

          <span className="text-xs text-[#686D78]">
            Explore the arena and see autonomous payment testing in action.
          </span>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ
