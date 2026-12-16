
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

function SettingsPage() {
  const [activeSection, setActiveSection] =
    useState<SettingsSection>('general')

  const [workspaceName, setWorkspaceName] = useState(
    'My AgentPit Workspace',
  )
  const [timezone, setTimezone] = useState('Africa/Lagos')
  const [network, setNetwork] = useState('testnet')

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('agentpit-theme') === 'dark'
      ? 'dark'
      : 'light'
  })

  const [notifications, setNotifications] = useState({
    simulationComplete: true,
    policyViolation: true,
    agentActivity: false,
    securityAlerts: true,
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

  const toggleNotification = (
    key: keyof typeof notifications,
  ) => {
    setNotifications((current) => ({
      ...current,
      [key]: !current[key],
    }))
    setSaved(false)
  }

  const handleSave = () => {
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
                to="/help"
                className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold text-[#6D56D2] hover:text-[#5B45BD] dark:text-[#A18CFF] dark:hover:text-white"
              >
                Visit Help Center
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
                            This name is visible within your workspace.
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
                      title="Wallet connection"
                      description="Manage the wallet associated with your testing workspace."
                    >
                      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-dashed border-[#C9C5BA] bg-white/60 p-5 dark:border-[#4A4E5D] dark:bg-[#252936] sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#6D56D2]/10 text-[#6D56D2] dark:text-[#A18CFF]">
                            <Wallet size={22} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#171923] dark:text-white">
                              No wallet connected
                            </p>

                            <p className="mt-1 text-[11px] text-[#454B58] dark:text-[#C0C4D0]">
                              Connect a Stellar wallet when integration is ready.
                            </p>
                          </div>
                        </div>

                        <span className="rounded-full bg-[#ECEAE3] px-3 py-2 text-[10px] font-bold text-[#454B58] dark:bg-[#363A49] dark:text-[#D0D3DC]">
                          NOT CONNECTED
                        </span>
                      </div>

                      <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#454B58] dark:text-[#C0C4D0]">
                        <Info
                          size={14}
                          className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#A18CFF]"
                        />
                        Wallet connection and transaction authorization
                        are separate steps. Connecting a wallet does not
                        grant an agent permission to spend.
                      </p>
                    </SettingsGroup>

                    <SettingsGroup
                      title="Stellar network"
                      description="Select the network environment for your testing workflow."
                    >
                      <div className="space-y-3">
                        <NetworkOption
                          active={network === 'testnet'}
                          title="Stellar Testnet"
                          description="Development and simulation environment."
                          label="RECOMMENDED"
                          onClick={() => {
                            setNetwork('testnet')
                            setSaved(false)
                          }}
                        />

                        <NetworkOption
                          active={network === 'mainnet'}
                          title="Stellar Mainnet"
                          description="Production Stellar network."
                          label="PRODUCTION"
                          onClick={() => {
                            setNetwork('mainnet')
                            setSaved(false)
                          }}
                        />
                      </div>

                      <p className="mt-3 text-[10px] text-[#777D89] dark:text-[#A6A8B5]">
                        This is a local selection only. Actual network
                        configuration will be handled by the integration.
                      </p>
                    </SettingsGroup>
                  </div>
                )}

                {/* NOTIFICATIONS */}
                {activeSection === 'notifications' && (
                  <SettingsGroup
                    title="Activity notifications"
                    description="Choose which events should appear in your notification feed."
                  >
                    <div className="divide-y divide-[#DDDAD1] dark:divide-[#363A49]">
                      <NotificationOption
                        title="Simulation completed"
                        description="When an agent finishes a simulation."
                        checked={notifications.simulationComplete}
                        onChange={() => toggleNotification('simulationComplete')}
                      />

                      <NotificationOption
                        title="Policy violations"
                        description="When an agent attempts an action outside its boundaries."
                        checked={notifications.policyViolation}
                        onChange={() => toggleNotification('policyViolation')}
                      />

                      <NotificationOption
                        title="Agent activity"
                        description="Updates when an agent starts or stops running."
                        checked={notifications.agentActivity}
                        onChange={() => toggleNotification('agentActivity')}
                      />

                      <NotificationOption
                        title="Security alerts"
                        description="Important changes involving access and security."
                        checked={notifications.securityAlerts}
                        onChange={() => toggleNotification('securityAlerts')}
                      />
                    </div>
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
                          description="Wallet connection does not automatically authorize agent spending."
                          status="SEPARATE AUTHORIZATION"
                        />

                        <SecurityRow
                          icon={Shield}
                          title="Policy boundaries"
                          description="Agent actions are evaluated against configured spending and destination rules."
                          status="POLICY CONTROL"
                        />

                        <SecurityRow
                          icon={Network}
                          title="Network environment"
                          description="Choose the appropriate Stellar network for your workflow."
                          status="CONFIGURABLE"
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
                        Don't just add a post-quantum key. Prove it protects you.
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
                          to="/help"
                          label="Help Center"
                          description="Guides and answers about AgentPit."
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

function NetworkOption({
  active,
  title,
  description,
  label,
  onClick,
}: {
  active: boolean
  title: string
  description: string
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
        active
          ? 'border-[#6D56D2] bg-[#6D56D2]/[0.04] dark:border-[#9A83FF] dark:bg-[#6D56D2]/[0.12]'
          : 'border-[#DDDAD1] bg-white hover:border-[#BDB5E0] dark:border-[#363A49] dark:bg-[#252936] dark:hover:border-[#6D56D2]'
      }`}
    >
      <span
        className={`h-4 w-4 shrink-0 rounded-full border-[5px] ${
          active
            ? 'border-[#6D56D2] bg-white dark:border-[#9A83FF] dark:bg-[#252936]'
            : 'border-[#C9C5BA] bg-white dark:border-[#626775] dark:bg-[#252936]'
        }`}
      />

      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-[#171923] dark:text-white">
          {title}
        </span>

        <span className="mt-1 block text-[10px] text-[#454B58] dark:text-[#C0C4D0]">
          {description}
        </span>
      </span>

      <span className="hidden rounded-full bg-[#ECEAE3] px-2.5 py-1 text-[9px] font-bold tracking-wide text-[#454B58] dark:bg-[#363A49] dark:text-[#D0D3DC] sm:block">
        {label}
      </span>
    </button>
  )
}

function NotificationOption({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-5 first:pt-0 last:pb-0">
      <div>
        <p className="text-xs font-semibold text-[#171923] dark:text-white">
          {title}
        </p>

        <p className="mt-1 text-[11px] leading-5 text-[#454B58] dark:text-[#C0C4D0]">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-[#6D56D2]' : 'bg-[#C9C5BA] dark:bg-[#4A4E5D]'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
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
