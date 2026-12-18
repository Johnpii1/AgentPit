import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  BookOpen,
  ChevronDown,
  CircleHelp,
  FileText,
  FlaskConical,
  LockKeyhole,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  LifeBuoy,
  X,
} from 'lucide-react'

const categories = [
  {
    id: 'getting-started',
    title: 'Getting started',
    description: 'Learn the basics of AgentPit.',
    icon: Sparkles,
    color: '#6D56D2',
  },
  {
    id: 'agents',
    title: 'Agents',
    description: 'Register and manage your agents.',
    icon: Bot,
    color: '#E47745',
  },
  {
    id: 'policies',
    title: 'Policies & controls',
    description: 'Understand agent boundaries.',
    icon: SlidersHorizontal,
    color: '#6D56D2',
  },
  {
    id: 'simulations',
    title: 'Simulations',
    description: 'Test agent behavior safely.',
    icon: FlaskConical,
    color: '#E47745',
  },
  {
    id: 'evaluations',
    title: 'Evaluations',
    description: 'Understand test results.',
    icon: ShieldCheck,
    color: '#6D56D2',
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Learn about safety and protection.',
    icon: LockKeyhole,
    color: '#E47745',
  },
]

const articles = [
  {
    id: 1,
    category: 'getting-started',
    question: 'What is AgentPit?',
    answer:
      'AgentPit is a testing environment for autonomous payment agents on Stellar. It helps you configure agents, define transaction boundaries, run controlled simulations and evaluate behavior before deployment.',
  },
  {
    id: 2,
    category: 'getting-started',
    question: 'How do I get started?',
    answer:
      'Start by registering an agent from your dashboard. Configure its details, define the policies it should follow, and use the simulation environment to test how it responds to different transaction scenarios.',
  },
  {
    id: 3,
    category: 'getting-started',
    question: 'Do I need to connect a wallet?',
    answer:
      'Wallet connectivity is part of the Stellar integration workflow. Connecting a wallet and authorizing an agent to perform transactions are separate actions. A wallet connection alone should not be treated as permission for an agent to spend funds.',
  },
  {
    id: 4,
    category: 'agents',
    question: 'How do I register a new agent?',
    answer:
      'Open the Agents section from your dashboard and select the option to register a new agent. Complete the available configuration fields and save your agent to your workspace.',
  },
  {
    id: 5,
    category: 'agents',
    question: 'Can I manage multiple agents?',
    answer:
      'Yes. AgentPit is designed to help you organize and inspect multiple autonomous agents from one workspace. Each agent can be reviewed and tested independently.',
  },
  {
    id: 6,
    category: 'policies',
    question: 'What are policies?',
    answer:
      'Policies define the boundaries an agent is expected to respect. They can be used to describe permitted behavior, transaction restrictions and other controls that should be evaluated during testing.',
  },
  {
    id: 7,
    category: 'policies',
    question: 'Why are spending limits important?',
    answer:
      'Spending limits help establish a maximum transaction boundary. Testing these limits helps reveal whether an agent behaves as expected when a proposed transaction exceeds its permitted threshold.',
  },
  {
    id: 8,
    category: 'simulations',
    question: 'What is a simulation?',
    answer:
      'A simulation is a controlled test scenario used to examine how an agent responds to specific conditions. For example, you can test spending-limit breaches, unauthorized destinations and unusual transaction patterns.',
  },
  {
    id: 9,
    category: 'simulations',
    question: 'Do simulations make real payments?',
    answer:
      'The simulation environment is intended for controlled testing, not for treating a test as a live payment. Always distinguish simulation results from actual on-chain transactions.',
  },
  {
    id: 10,
    category: 'evaluations',
    question: 'What does an evaluation show?',
    answer:
      'Evaluations help you inspect how an agent performed against the conditions and boundaries defined for a test. Review flagged behavior and failed checks before considering deployment.',
  },
  {
    id: 11,
    category: 'evaluations',
    question: 'What should I do when an agent fails a test?',
    answer:
      'Inspect the scenario and the reported behavior, review the agent configuration and its policies, make any necessary corrections, and run the test again. Do not assume an agent is ready simply because it has completed a simulation.',
  },
  {
    id: 12,
    category: 'security',
    question: 'Does connecting a wallet authorize an agent to spend?',
    answer:
      'No. Connecting a wallet and granting an agent transaction permissions are different operations. Any spending authority should require a separate, explicit authorization process.',
  },
  {
    id: 13,
    category: 'security',
    question: 'Should I deploy an agent immediately after testing?',
    answer:
      'No. Review the evaluation results, investigate flagged behavior and verify that the required policies are enforced before considering a deployment.',
  },
]

function HelpPage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [openArticle, setOpenArticle] = useState<number | null>(1)

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase()

    return articles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        article.category === selectedCategory

      const matchesSearch =
        !query ||
        article.question.toLowerCase().includes(query) ||
        article.answer.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [search, selectedCategory])

  const selectCategory = (category: string) => {
    setSelectedCategory(category)
    setOpenArticle(null)
  }

  const clearSearch = () => {
    setSearch('')
    setSelectedCategory('all')
    setOpenArticle(null)
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">
      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E5E2D9] bg-[#F5F3ED]/95 backdrop-blur-xl dark:border-[#363A49] dark:bg-[#11131A]/95">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

          <Link
            to="/dashboard"
            aria-label="AgentPit home"
            className="flex items-center transition-transform duration-200 hover:scale-[1.02]"
          >
            <img
              src={agentPitLightLogo}
              alt="AgentPit"
              className="h-auto w-[150px] max-h-[48px] object-contain dark:hidden"
              draggable={false}
            />

            <img
              src={agentPitDarkLogo}
              alt="AgentPit"
              className="hidden h-auto w-[150px] max-h-[48px] object-contain dark:block"
              draggable={false}
            />
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 text-[10px] font-semibold transition-colors hover:border-[#6D56D2]/40 hover:text-[#6D56D2] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#E0E2E9] dark:hover:border-[#9A83FF]/50 dark:hover:text-[#9A83FF]"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        {/* Hero */}
        <section className="relative overflow-hidden pb-16 pt-16 sm:pb-20 sm:pt-24">
          <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#6D56D2]/10 blur-[100px] dark:bg-[#9A83FF]/15" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#E47745]/10 blur-[100px]" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#6D56D2]/15 bg-[#6D56D2]/[0.05] px-4 py-2 dark:border-[#9A83FF]/25 dark:bg-[#9A83FF]/[0.08]">
              <Sparkles size={13} className="text-[#6D56D2] dark:text-[#9A83FF]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#6D56D2] dark:text-[#9A83FF]">
                AgentPit knowledge base
              </span>
            </div>

            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.065em] sm:text-5xl lg:text-[68px]">
              How can we
              <span className="text-[#6D56D2] dark:text-[#9A83FF]"> help?</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
              Find answers, understand your testing environment and learn
              how to get the most out of AgentPit.
            </p>

            {/* Search */}
            <div className="mx-auto mt-9 flex max-w-2xl items-center gap-3 rounded-2xl border border-[#E5E2D9] bg-white p-2.5 shadow-[0_12px_50px_rgba(32,35,43,0.045)] transition-all focus-within:border-[#6D56D2]/50 focus-within:shadow-[0_12px_50px_rgba(109,86,210,0.08)] dark:border-[#363A49] dark:bg-[#1B1E28] dark:shadow-[0_12px_50px_rgba(0,0,0,0.18)] dark:focus-within:border-[#9A83FF]/50">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3ED] text-[#6D56D2] dark:bg-[#252936] dark:text-[#9A83FF]">
                <Search size={18} />
              </div>

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setOpenArticle(null)
                }}
                placeholder="Search for answers, topics or questions..."
                className="min-w-0 flex-1 bg-transparent text-xs text-[#20232B] outline-none placeholder:text-[#A0A3AA] dark:text-white dark:placeholder:text-[#85899A] sm:text-sm"
                aria-label="Search help articles"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="rounded-lg p-2 text-[#89909A] transition-colors hover:bg-[#F5F3ED] hover:text-[#20232B] dark:text-[#A6A8B5] dark:hover:bg-[#252936] dark:hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <p className="mt-4 text-[10px] text-[#A0A3AA] dark:text-[#85899A]">
              Search across guides, questions and platform topics.
            </p>
          </motion.div>
        </section>

        {/* Categories */}
        <section>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
                EXPLORE THE KNOWLEDGE BASE
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                Browse by topic.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => selectCategory('all')}
              className={`text-[10px] font-semibold transition-colors ${selectedCategory === 'all'
                ? 'text-[#6D56D2] dark:text-[#9A83FF]'
                : 'text-[#686D78] hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]'
                }`}
            >
              View all topics <ArrowRight size={12} className="ml-1 inline" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const Icon = category.icon
              const active = selectedCategory === category.id

              return (
                <motion.button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(category.id)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.045 }}
                  className={`group flex min-h-[126px] items-start gap-4 rounded-2xl border p-5 text-left transition-all ${active
                    ? 'border-[#6D56D2]/40 bg-[#6D56D2]/[0.045] shadow-[0_8px_30px_rgba(109,86,210,0.06)] dark:border-[#9A83FF]/40 dark:bg-[#9A83FF]/[0.08]'
                    : 'border-[#E5E2D9] bg-white/70 hover:-translate-y-1 hover:border-[#6D56D2]/30 hover:bg-white dark:border-[#363A49] dark:bg-[#1B1E28]/70 dark:hover:border-[#9A83FF]/35 dark:hover:bg-[#1B1E28]'
                    }`}
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${category.color}12`,
                      color: category.color,
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold tracking-tight">
                        {category.title}
                      </h3>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-[#C0C0C0] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#6D56D2] dark:text-[#85899A] dark:group-hover:text-[#9A83FF]"
                      />
                    </div>
                    <p className="mt-2 text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                      {category.description}
                    </p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-20 grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#E47745]">
              ANSWERS & GUIDANCE
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.055em]">
              Frequently asked
              <span className="text-[#6D56D2] dark:text-[#9A83FF]"> questions.</span>
            </h2>
            <p className="mt-4 max-w-sm text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0]">
              Quick answers to common questions about configuring agents,
              setting boundaries and evaluating behavior.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => selectCategory('all')}
                className={`rounded-full px-4 py-2 text-[9px] font-semibold transition-colors ${selectedCategory === 'all'
                  ? 'bg-[#20232B] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                  : 'border border-[#E5E2D9] bg-white text-[#686D78] hover:border-[#6D56D2]/40 dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:border-[#9A83FF]/40'
                  }`}
              >
                All questions
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(category.id)}
                  className={`rounded-full px-4 py-2 text-[9px] font-semibold transition-colors ${selectedCategory === category.id
                    ? 'bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                    : 'border border-[#E5E2D9] bg-white text-[#686D78] hover:border-[#6D56D2]/40 dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] dark:hover:border-[#9A83FF]/40'
                    }`}
                >
                  {category.title}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between border-b border-[#E5E2D9] pb-4 dark:border-[#363A49]">
              <div>
                <h3 className="text-sm font-semibold">
                  {selectedCategory === 'all'
                    ? 'Popular questions'
                    : categories.find(
                      (category) => category.id === selectedCategory,
                    )?.title}
                </h3>
                <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                  {filteredArticles.length} helpful articles
                </p>
              </div>

              {(search || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="text-[10px] font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#9A83FF] dark:hover:text-white"
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="divide-y divide-[#E5E2D9] border-t border-[#E5E2D9] dark:divide-[#363A49] dark:border-[#363A49]">
              {filteredArticles.length > 0 ? (
                filteredArticles.map((article, index) => {
                  const isOpen = openArticle === article.id

                  return (
                    <motion.div
                      key={article.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenArticle(isOpen ? null : article.id)
                        }
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left"
                      >
                        <span className="flex items-start gap-3">
                          <span className="mt-0.5 text-[9px] font-bold text-[#A0A3AA] dark:text-[#85899A]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-semibold leading-5 text-[#20232B] dark:text-[#F1F0F5] sm:text-sm">
                            {article.question}
                          </span>
                        </span>

                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${isOpen
                            ? 'rotate-180 bg-[#6D56D2] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : 'bg-white text-[#686D78] dark:bg-[#252936] dark:text-[#C0C4D0]'
                            }`}
                        >
                          <ChevronDown size={15} />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-2xl pb-6 pl-7 text-[11px] leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-xs">
                              {article.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                })
              ) : (
                <div className="py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#89909A] dark:bg-[#1B1E28] dark:text-[#A6A8B5]">
                    <Search size={19} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold">
                    No articles found
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-[10px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                    Try another search term or clear your filters to see
                    all available articles.
                  </p>
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="mt-5 rounded-full bg-[#6D56D2] px-5 py-2.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#5B45BD] dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B2A2FF]"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Support section */}
        <section className="relative mt-20 overflow-hidden rounded-[28px] bg-[#20232B] p-7 text-white sm:p-10 lg:p-12 dark:bg-[#1B1E28]">
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#6D56D2]/30 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-[35%] h-64 w-64 rounded-full bg-[#E47745]/15 blur-[100px]" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#9A83FF]">
                <LifeBuoy size={23} />
              </div>

              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#9A83FF]">
                NEED MORE HELP?
              </p>

              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.055em] sm:text-4xl">
                We're here to help you
                <span className="text-[#9A83FF]"> figure it out.</span>
              </h2>

              <p className="mt-4 max-w-lg text-xs leading-6 text-white/50">
                If you cannot find the answer you're looking for, reach out
                through the official AgentPit support channel.
              </p>
            </div>

            <div className="relative shrink-0">
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:min-w-[260px]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D56D2]">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Help resources</p>
                    <p className="mt-1 text-[9px] text-white/40">
                      AgentPit knowledge base
                    </p>
                  </div>
                </div>

                <div className="my-5 h-px bg-white/10" />

                <div className="space-y-3 text-[10px] text-white/60">
                  <div className="flex items-center gap-2">
                    <FileText size={13} className="text-[#9A83FF]" />
                    Platform guides
                  </div>
                  <div className="flex items-center gap-2">
                    <CircleHelp size={13} className="text-[#E47745]" />
                    Frequently asked questions
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={13} className="text-[#9A83FF]" />
                    Security guidance
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col justify-between gap-4 border-t border-[#E5E2D9] pt-6 sm:flex-row sm:items-center dark:border-[#363A49]">
          <div>
            <p className="text-xs font-bold tracking-tight">
              AgentPit<span className="text-[#6D56D2] dark:text-[#9A83FF]">.</span>
            </p>
            <p className="mt-1 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
              Autonomous payment testing on Stellar.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <Link
              to="/dashboard"
              className="text-[10px] font-semibold text-[#686D78] transition-colors hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]"
            >
              Dashboard
            </Link>
            <span className="text-[9px] text-[#C0C0C0] dark:text-[#85899A]">
              Help Center
            </span>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default HelpPage