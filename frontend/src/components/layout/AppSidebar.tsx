
import {
  Activity,
  Bot,
  LogOut,
  FileCheck2,
  Fingerprint,
  SlidersHorizontal,
  X,
  Zap,
  ShieldCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import agentPitDarkLogo from '../../assets/images/agentpit.light.png'
import agentPitLightLogo from '../../assets/images/agentpit.png'

function AppSidebar({
  currentPath,
  open,
  onClose,
}: {
  currentPath: string
  open: boolean
  onClose: () => void
}) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const who = user?.kind === 'wallet' && user.public_key ? `${user.public_key.slice(0, 4)}…${user.public_key.slice(-4)}` : 'Guest'
  const groups = [
    {
      label: 'WORKSPACE',
      items: [
        { label: 'Overview', icon: Activity, path: '/dashboard' },
        { label: 'Agents', icon: Bot, path: '/agents' },
        { label: 'Simulations', icon: Zap, path: '/simulations' },
        { label: 'Policies', icon: ShieldCheck, path: '/policies' },
      ],
    },
    {
      label: 'INTELLIGENCE',
      items: [
        { label: 'Evaluations', icon: FileCheck2, path: '/evaluations' },
        { label: 'Activity', icon: Fingerprint, path: '/activity' },
      ],
    },
  ]

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#20232B]/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#E5E2D9] bg-[#F5F3ED] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#E5E2D9] px-6 dark:border-[#363A49]">
          <Link to="/" className="flex items-center">
            <img
              src={agentPitLightLogo}
              alt="AgentPit"
              className="h-9 w-auto object-contain dark:hidden"
            />
            <img
              src={agentPitDarkLogo}
              alt="AgentPit"
              className="hidden h-9 w-auto object-contain dark:block"
            />
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-full p-2 text-[#686D78] hover:bg-[#EAE7DF] dark:text-[#C0C4D0] dark:hover:bg-[#252936] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pt-6">
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E2D9] bg-white/70 p-3 dark:border-[#363A49] dark:bg-[#1B1E28]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6D56D2] text-sm font-bold text-white">
              {user?.kind === 'wallet' ? 'W' : 'G'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                {user?.kind === 'wallet' ? 'Your workspace' : 'Guest workspace'}
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Private to you
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 pt-9">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[9px] font-bold tracking-[0.18em] text-[#A0A3AA] dark:text-[#85899A]">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = item.path === currentPath

                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-all ${
                        active
                          ? 'bg-[#20232B] font-semibold text-white dark:bg-[#252936]'
                          : 'text-[#686D78] hover:bg-white hover:text-[#20232B] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white'
                      }`}
                    >
                      <Icon size={16} />
                      {item.label}
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#9A83FF]" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t border-[#E5E2D9] p-4 dark:border-[#363A49]">
          <Link
            to="/settings"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]"
          >
            <SlidersHorizontal size={16} />
            Settings
          </Link>

          <div className="mt-3 flex items-center gap-3 border-t border-[#E5E2D9] pt-4 dark:border-[#363A49]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#20232B] text-[10px] font-bold text-white dark:bg-[#252936]">
              {user?.kind === 'wallet' ? 'W' : 'G'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-semibold text-[#20232B] dark:text-white">{who}</p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                {user?.kind === 'wallet' ? 'Wallet sign-in' : 'Guest session'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={() => {
                signOut()
                navigate('/login')
              }}
              className="rounded-full p-2 text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default AppSidebar

