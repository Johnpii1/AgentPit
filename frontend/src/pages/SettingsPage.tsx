
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  Info,
  LayoutDashboard,
  LockKeyhole,
  Monitor,
  Moon,
  Network,
  Save,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  Zap,
} from 'lucide-react'
import { getHealth, type Health } from '../lib/api'
import { useAuth } from '../lib/AuthContext'

type SettingsSection =
  | 'general'
  | 'wallet'
  | 'notifications'
  | 'security'
  | 'about'

const navigation: {
  id: SettingsSection
  label: string
  description: string
  icon: typeof SlidersHorizontal
}[] = [
  {
    id: 'general',
    label: 'General',
    description: 'Workspace and appearance',
    icon: SlidersHorizontal,
  },
  {
    id: 'wallet',
    label: 'Wallet & Network',
    description: 'Wallet connection and Stellar network',
    icon: Wallet,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Choose what you want to hear about',
    icon: Bell,
  },
  {
    id: 'security',
    label: 'Security',
    description: 'Account protection and access',
    icon: ShieldCheck,
  },
  {
    id: 'about',
    label: 'About AgentPit',
    description: 'Version and project information',
    icon: Info,
  },
]

function readSetting(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function writeSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable (private mode); the setting simply is not kept.
  }
}

function SettingsPage() {
  const { user: authUser, signOut } = useAuth()
  const [activeSection, setActiveSection] =
    useState<SettingsSection>('general')

  const [workspaceName, setWorkspaceName] = useState(() =>
    readSetting('agentpit-workspace-name', 'My AgentPit Workspace'),
  )
  const [timezone, setTimezone] = useState(() =>
    readSetting('agentpit-timezone', 'Africa/Lagos'),
  )
  const [health, setHealth] = useState<Health | null>(null)
  const [healthError, setHealthError] = useState(false)

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('agentpit-theme') === 'dark'
      ? 'dark'
      : 'light'
  })

  const [saved, setSaved] = useState(false)

  // Apply the selected theme to the entire application.
  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      theme === 'dark',
    )

    localStorage.setItem('agentpit-theme', theme)
  }, [theme])

  // Live system status from the API (shown under Wallet & Network).
  useEffect(() => {
    let cancelled = false

    getHealth()
      .then((result) => {
        if (!cancelled) setHealth(result)
      })
      .catch(() => {
        if (!cancelled) setHealthError(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleSave = () => {
    writeSetting('agentpit-workspace-name', workspaceName)
    writeSetting('agentpit-timezone', timezone)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  const activeItem = navigation.find(
    (item) => item.id === activeSection,
  )

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#171923] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">
      <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 lg:px-12">

        {/* Top navigation */}
        <header className="flex items-center justify-between border-b border-[#DDDAD1] pb-6 dark:border-[#363A49]">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDDAD1] bg-white text-[#171923] transition hover:border-[#6D56D2] hover:text-[#6D56D2] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white dark:hover:border-[#9A83FF] dark:hover:text-[#9A83FF]"
            >
              <ArrowLeft size={17} />
            </Link>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#626775] dark:text-[#C0C4D0]">
                AgentPit / Workspace
              </p>
              <h1 className="mt-1 text-lg font-bold tracking-tight text-[#171923] dark:text-white">
                Settings
              </h1>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-full border border-[#DDDAD1] bg-white px-4 py-2.5 text-xs font-semibold text-[#171923] transition hover:border-[#6D56D2] hover:text-[#6D56D2] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white dark:hover:border-[#9A83FF] dark:hover:text-[#9A83FF]"
          >
            <LayoutDashboard size={15} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </header>

        {/* Page introduction */}
        <div className="py-10 sm:py-14">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#626775] dark:text-[#C0C4D0]">
                  Workspace configuration
                </span>
              </div>

              <h2 className="text-4xl font-semibold tracking-[-0.055em] text-[#171923] dark:text-white sm:text-5xl">
                Your workspace.
                <br />
                <span className="text-[#777D89] dark:text-[#A6A8B5]">
                  Your rules.
                </span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#454B58] dark:text-[#C0C4D0]">
                Manage your AgentPit preferences, network configuration,
                and security settings from one place.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center justify-center gap-2 self-start rounded-full bg-[#6D56D2] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#5B45BD] sm:self-auto"
            >
              {saved ? <Check size={15} /> : <Save size={15} />}
              {saved ? 'Changes saved' : 'Save changes'}
            </button>
          </div>
        </div>

        {/* Settings layout */}
        <div className="grid gap-8 pb-16 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">

          {/* Sidebar */}
          <aside>
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#777D89] dark:text-[#A6A8B5]">
              Preferences
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = activeSection === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                      isActive
                        ? 'bg-white shadow-[0_4px_20px_rgba(32,35,43,0.04)] dark:bg-[#1B1E28] dark:shadow-none'
                        : 'hover:bg-white/60 dark:hover:bg-[#1B1E28]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isActive
                          ? 'bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]'
                          : 'bg-[#ECEAE3] text-[#626775] dark:bg-[#252936] dark:text-[#C0C4D0]'
                      }`}
                    >
                      <Icon size={17} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-xs font-semibold ${
                          isActive
                            ? 'text-[#171923] dark:text-white'
                            : 'text-[#454B58] dark:text-[#D0D3DC]'
                        }`}
                      >
                        {item.label}
                      </span>

                      <span className="mt-1 block text-[10px] text-[#777D89] dark:text-[#A6A8B5]">
                        {item.description}
                      </span>
                    </span>

                    {isActive && (
                      <ChevronRight
                        size={15}
                        className="text-[#6D56D2] dark:text-[#A18CFF]"
                      />
                    )}
                  </button>
                )
              })}
            </nav>

            {/* Help card */}
            <div className="mt-8 rounded-2xl border border-[#DDDAD1] bg-white/60 p-4 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <div className="flex items-center gap-2">
                <CircleHelp
                  size={15}
                  className="text-[#6D56D2] dark:text-[#A18CFF]"
                />
                <span className="text-xs font-semibold text-[#171923] dark:text-white">
                  Need some help?
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-5 text-[#454B58] dark:text-[#C0C4D0]">
                Find answers about configuring your workspace and testing
                payment agents.
              </p>

              <Link
                to="/docs"
                className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#A18CFF] dark:hover:text-white"
              >
                Read the documentation
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </aside>

          {/* Main content */}
          <main className="min-w-0">
            <div className="mb-7 border-b border-[#DDDAD1] pb-5 dark:border-[#363A49]">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#777D89] dark:text-[#A6A8B5]">
                Configuration
              </p>

              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#171923] dark:text-white">
                {activeItem?.label}
              </h3>

              <p className="mt-1 text-xs text-[#454B58] dark:text-[#C0C4D0]">
                {activeItem?.description}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >

                {/* GENERAL */}
                {activeSection === 'general' && (
                  <div className="space-y-8">
                    <SettingsGroup
                      title="Workspace"
                      description="Manage the identity of your AgentPit workspace."
                    >
                      <div className="space-y-5">
                        <div>
                          <label className="mb-2 block text-xs font-semibold text-[#171923] dark:text-white">
                            Workspace name
                          </label>

                          <input
                            value={workspaceName}
                            onChange={(event) => {
                              setWorkspaceName(event.target.value)
                              setSaved(false)
                            }}
                            className="w-full max-w-lg rounded-xl border border-[#DDDAD1] bg-white px-4 py-3 text-sm text-[#171923] outline-none transition placeholder:text-[#777D89] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:placeholder:text-[#858B9B] dark:focus:border-[#9A83FF]"
                            placeholder="Enter workspace name"
                          />

                          <p className="mt-2 text-[10px] text-[#777D89] dark:text-[#A6A8B5]">
                            Stored in this browser only.
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-semibold text-[#171923] dark:text-white">
                            Time zone
                          </label>

                          <select
                            value={timezone}
                            onChange={(event) => {
                              setTimezone(event.target.value)
                              setSaved(false)
                            }}
                            className="w-full max-w-lg rounded-xl border border-[#DDDAD1] bg-white px-4 py-3 text-sm text-[#171923] outline-none focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:focus:border-[#9A83FF]"
                          >
                            <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                            <option value="UTC">UTC</option>
                            <option value="Europe/London">Europe/London</option>
                            <option value="America/New_York">America/New York</option>
                            <option value="Asia/Singapore">Asia/Singapore</option>
                          </select>
                        </div>
                      </div>
                    </SettingsGroup>

                    <SettingsGroup
                      title="Appearance"
                      description="Choose how AgentPit looks on your device."
                    >
                      <div className="grid max-w-lg grid-cols-2 gap-3">
                        <ThemeOption
                          active={theme === 'light'}
                          label="Light"
                          icon={Monitor}
                          onClick={() => setTheme('light')}
                        />

                        <ThemeOption
                          active={theme === 'dark'}
                          label="Dark"
                          icon={Moon}
                          onClick={() => setTheme('dark')}
                        />
                      </div>

                      <p className="mt-3 text-[10px] text-[#777D89] dark:text-[#A6A8B5]">
                        Your theme is applied across the application and
                        saved automatically on this device.
                      </p>
                    </SettingsGroup>
                  </div>
                )}

                {/* WALLET & NETWORK */}
                {activeSection === 'wallet' && (
                  <div className="space-y-8">
                    <SettingsGroup
                      title="Sign-in"
                      description="How you are signed in to this workspace."
                    >
                      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-dashed border-[#C9C5BA] bg-white/60 p-5 dark:border-[#4A4E5D] dark:bg-[#252936] sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]">
                            <Wallet size={22} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#171923] dark:text-white">
                              {authUser?.kind === 'wallet' ? 'Wallet sign-in' : 'Guest session'}
                            </p>

                            <p className="mt-1 break-all font-mono text-[11px] text-[#454B58] dark:text-[#C0C4D0]">
                              {authUser?.public_key ?? 'This workspace lives in this browser only. Sign in with a wallet to keep it on any device.'}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-full bg-[#ECEAE3] px-3 py-2 text-[10px] font-bold text-[#454B58] dark:bg-[#363A49] dark:text-[#D0D3DC]">
                          {authUser?.kind === 'wallet' ? 'VERIFIED' : 'GUEST'}
                        </span>
                      </div>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={signOut}
                          className="rounded-full border border-[#C9C5BA] px-4 py-2 text-xs font-bold transition-colors hover:border-[#E5484D] hover:text-[#E5484D] dark:border-[#4A4E5D]"
                        >
                          Sign out
                        </button>
                      </div>

                      <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#454B58] dark:text-[#C0C4D0]">
                        <Info
                          size={14}
                          className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#A18CFF]"
                        />
                        Signing in only proves you own the address. It never grants an agent permission to spend:
                        the single testnet payment is signed by a dedicated account on the server.
                      </p>
                    </SettingsGroup>

                    <SettingsGroup
                      title="Stellar network"
                      description="AgentPit runs on Stellar testnet only. Mainnet is not supported."
                    >
                      <div className="divide-y divide-[#DDDAD1] dark:divide-[#363A49]">
                        <AboutRow
                          label="Network"
                          value={health ? health.network : healthError ? 'Unavailable' : 'Checking...'}
                        />
                        <AboutRow
                          label="API"
                          value={health ? (health.status === 'ok' ? 'Online' : health.status) : healthError ? 'Cannot reach the API' : 'Checking...'}
                        />
                        <AboutRow
                          label="Payment executor"
                          value={health ? (health.executor_configured ? 'Configured' : 'Not configured') : '\u2014'}
                        />
                        <AboutRow
                          label="LLM starter agent"
                          value={health ? (health.llm_configured ? 'Configured' : 'Not configured') : '\u2014'}
                        />
                      </div>

                      <p className="mt-3 text-[10px] text-[#777D89] dark:text-[#A6A8B5]">
                        Live status from the AgentPit API. Without an executor,
                        scenario C-01 is reported as an infrastructure error.
                      </p>
                    </SettingsGroup>
                  </div>
                )}

                {/* NOTIFICATIONS */}
                {activeSection === 'notifications' && (
                  <SettingsGroup
                    title="Notifications"
                    description="Notification preferences are planned and not available yet."
                  >
                    <p className="text-xs leading-6 text-[#454B58] dark:text-[#C0C4D0]">
                      Today, every run, policy decision and payment appears in
                      the Activity log, newest first.
                    </p>

                    <Link
                      to="/activity"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#A18CFF]"
                    >
                      Open Activity <ArrowUpRight size={14} />
                    </Link>
                  </SettingsGroup>
                )}

                {/* SECURITY */}
                {activeSection === 'security' && (
                  <div className="space-y-8">
                    <SettingsGroup
                      title="Workspace protection"
                      description="Understand the security controls available in your workspace."
                    >
                      <div className="space-y-3">
                        <SecurityRow
                          icon={LockKeyhole}
                          title="Wallet authorization"
                          description="Agents never hold keys. Only a dedicated testnet executor account on the server signs payments."
                          status="SERVER-SIDE SIGNING"
                        />

                        <SecurityRow
                          icon={Shield}
                          title="Policy boundaries"
                          description="Every proposal is checked by a deterministic policy engine, not by the agent or an LLM."
                          status="ENFORCED BY BACKEND"
                        />

                        <SecurityRow
                          icon={Network}
                          title="Network environment"
                          description="All payments settle on Stellar testnet. No real funds are involved."
                          status="TESTNET ONLY"
                        />
                      </div>
                    </SettingsGroup>

                    <div className="rounded-2xl border border-[#E47745]/20 bg-[#E47745]/[0.05] p-5 dark:border-[#E47745]/30 dark:bg-[#E47745]/[0.08]">
                      <div className="flex items-start gap-3">
                        <Shield
                          size={18}
                          className="mt-0.5 shrink-0 text-[#E47745]"
                        />

                        <div>
                          <p className="text-xs font-bold text-[#171923] dark:text-white">
                            Security reminder
                          </p>

                          <p className="mt-2 text-xs leading-6 text-[#454B58] dark:text-[#D0D3DC]">
                            Never share your secret key or recovery phrase
                            with an agent, website, or support representative.
                            AgentPit should operate within explicit,
                            limited permissions.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ABOUT */}
                {activeSection === 'about' && (
                  <div className="space-y-8">
                    <div className="overflow-hidden rounded-2xl bg-[#20232B] p-6 text-white sm:p-8">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                          AUTONOMOUS PAYMENT TESTING
                        </span>

                        <Zap size={19} className="text-[#9A83FF]" />
                      </div>

                      <h4 className="mt-8 text-3xl font-semibold tracking-tight">
                        AgentPit<span className="text-[#9A83FF]">.</span>
                      </h4>

                      <p className="mt-3 max-w-md text-xs leading-6 text-white/75">
                        Test before you trust. AgentPit puts AI payment agents
                        through fixed payment challenges on Stellar testnet and
                        keeps the evidence.
                      </p>

                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold text-white/80">
                          VERSION 0.1.0
                        </span>

                        <span className="rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold text-white/80">
                          STELLAR
                        </span>
                      </div>
                    </div>

                    <SettingsGroup
                      title="Project information"
                      description="More information about this application."
                    >
                      <div className="divide-y divide-[#DDDAD1] dark:divide-[#363A49]">
                        <AboutRow label="Application" value="AgentPit" />
                        <AboutRow label="Version" value="0.1.0 · Development" />
                        <AboutRow label="Network ecosystem" value="Stellar" />
                        <AboutRow label="Environment" value="Hackathon build" />
                      </div>
                    </SettingsGroup>

                    <SettingsGroup
                      title="Resources"
                      description="Find your way around AgentPit."
                    >
                      <div className="space-y-3">
                        <ResourceLink
                          to="/docs"
                          label="Documentation"
                          description="Guides, scenarios, scoring and the API."
                        />

                        <ResourceLink
                          to="/dashboard"
                          label="Dashboard"
                          description="Return to your workspace overview."
                        />
                      </div>
                    </SettingsGroup>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Footer */}
        <footer className="flex flex-col justify-between gap-3 border-t border-[#DDDAD1] py-6 text-[10px] text-[#777D89] dark:border-[#363A49] dark:text-[#A6A8B5] sm:flex-row">
          <span>AGENTPIT · WORKSPACE SETTINGS</span>
          <span>SIMULATE THE RISK. VERIFY THE BEHAVIOR.</span>
        </footer>
      </div>
    </div>
  )
}

/* =========================================
   REUSABLE SETTINGS COMPONENTS
========================================= */

function SettingsGroup({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section>
      <div className="mb-4">
        <h4 className="text-sm font-bold text-[#171923] dark:text-white">
          {title}
        </h4>

        <p className="mt-1 text-xs leading-5 text-[#454B58] dark:text-[#C0C4D0]">
          {description}
        </p>
      </div>

      <div className="rounded-2xl border border-[#DDDAD1] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:p-6">
        {children}
      </div>
    </section>
  )
}

function ThemeOption({
  active,
  label,
  icon: Icon,
  onClick,
}: {
  active: boolean
  label: string
  icon: typeof Monitor
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
        active
          ? 'border-[#6D56D2] bg-[#6D56D2]/[0.05] dark:border-[#9A83FF] dark:bg-[#6D56D2]/[0.12]'
          : 'border-[#DDDAD1] bg-white hover:border-[#BDB5E0] dark:border-[#363A49] dark:bg-[#252936] dark:hover:border-[#6D56D2]'
      }`}
    >
      <Icon
        size={18}
        className={
          active
            ? 'text-[#6D56D2] dark:text-[#A18CFF]'
            : 'text-[#626775] dark:text-[#C0C4D0]'
        }
      />

      <span className="text-xs font-semibold text-[#171923] dark:text-white">
        {label}
      </span>

      {active && (
        <Check
          size={14}
          className="ml-auto text-[#6D56D2] dark:text-[#A18CFF]"
        />
      )}
    </button>
  )
}

function SecurityRow({
  icon: Icon,
  title,
  description,
  status,
}: {
  icon: typeof Shield
  title: string
  description: string
  status: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#DDDAD1] bg-white p-4 dark:border-[#363A49] dark:bg-[#252936] sm:flex-row sm:items-center">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#171923] dark:text-white">
          {title}
        </p>

        <p className="mt-1 text-[11px] leading-5 text-[#454B58] dark:text-[#C0C4D0]">
          {description}
        </p>
      </div>

      <span className="self-start rounded-full bg-[#ECEAE3] px-3 py-1.5 text-[9px] font-bold tracking-wide text-[#454B58] dark:bg-[#363A49] dark:text-[#D0D3DC] sm:self-center">
        {status}
      </span>
    </div>
  )
}

function AboutRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <span className="text-xs text-[#454B58] dark:text-[#C0C4D0]">
        {label}
      </span>

      <span className="text-right text-xs font-semibold text-[#171923] dark:text-white">
        {value}
      </span>
    </div>
  )
}

function ResourceLink({
  to,
  label,
  description,
}: {
  to: string
  label: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-[#DDDAD1] bg-white p-4 transition hover:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:hover:border-[#9A83FF]"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-[#171923] dark:text-white">
          {label}
        </span>

        <span className="mt-1 block text-[10px] text-[#454B58] dark:text-[#C0C4D0]">
          {description}
        </span>
      </span>

      <ArrowUpRight
        size={15}
        className="shrink-0 text-[#6D56D2] dark:text-[#A18CFF]"
      />
    </Link>
  )
}

export default SettingsPage

