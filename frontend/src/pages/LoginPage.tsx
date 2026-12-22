import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { UserRound, Wallet, X } from 'lucide-react'

import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'
import stellarLogo from '../assets/images/stellar1.png'

import { describeError } from '../lib/api'
import { useAuth } from '../lib/AuthContext'

const dots = [
  { x: '7%', y: '18%', size: 8, delay: 0, duration: 6, color: '#6D56D2' },
  { x: '16%', y: '42%', size: 5, delay: 1, duration: 8, color: '#E47745' },
  { x: '9%', y: '72%', size: 10, delay: 2, duration: 7, color: '#9A83FF' },
  { x: '24%', y: '85%', size: 6, delay: 0.5, duration: 9, color: '#6D56D2' },
  { x: '30%', y: '12%', size: 6, delay: 2, duration: 7, color: '#9A83FF' },
  { x: '65%', y: '14%', size: 8, delay: 1, duration: 8, color: '#6D56D2' },
  { x: '76%', y: '25%', size: 12, delay: 2, duration: 6, color: '#9A83FF' },
  { x: '88%', y: '15%', size: 5, delay: 0, duration: 7, color: '#E47745' },
  { x: '94%', y: '38%', size: 8, delay: 1.5, duration: 9, color: '#6D56D2' },
  { x: '82%', y: '58%', size: 6, delay: 3, duration: 8, color: '#E47745' },
  { x: '72%', y: '76%', size: 10, delay: 1, duration: 7, color: '#9A83FF' },
  { x: '91%', y: '82%', size: 9, delay: 2, duration: 6, color: '#6D56D2' },
  { x: '60%', y: '91%', size: 5, delay: 0.5, duration: 8, color: '#E47745' },
]

function LoginPage() {
  const { user, signInWithWallet, signInAsGuest } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [busy, setBusy] = useState<'wallet' | 'guest' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const from =
    (location.state as { from?: string } | null)?.from || '/dashboard'

  if (user) return <Navigate to={from} replace />

  const run = async (
    kind: 'wallet' | 'guest',
    action: () => Promise<void>,
  ) => {
    setBusy(kind)
    setError(null)

    try {
      await action()
      navigate(from, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error && !('status' in err)
          ? err.message
          : describeError(err),
      )
    } finally {
      setBusy(null)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F3ED] text-[#20232B] dark:bg-[#11131A] dark:text-white">
      <style>{`
        @keyframes float-dot {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }

          25% {
            transform: translate(12px, -22px) scale(1.15);
          }

          50% {
            transform: translate(24px, 0) scale(1);
          }

          75% {
            transform: translate(10px, 18px) scale(0.85);
          }
        }

        @keyframes stellar-glow {
          0%, 100% {
            opacity: 0.6;
            transform: translateY(-50%) scale(1);
          }

          50% {
            opacity: 1;
            transform: translateY(-50%) scale(1.15);
          }
        }

        @keyframes login-appear {
          from {
            opacity: 0;
            transform: translateY(18px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .floating-dot {
          animation: float-dot ease-in-out infinite;
        }

        .stellar-glow {
          animation: stellar-glow 8s ease-in-out infinite;
        }

        .login-card {
          animation: login-appear 0.6s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .floating-dot,
          .stellar-glow,
          .login-card {
            animation: none !important;
          }
        }
      `}</style>

      {/* Background artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="stellar-glow absolute -right-[10%] top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-[#6D56D2]/10 blur-[100px] dark:bg-[#9A83FF]/15" />

        <img
          src={stellarLogo}
          alt=""
          draggable={false}
          className="absolute -right-[12%] top-1/2 hidden w-[55vw] max-w-[850px] -translate-y-1/2 rotate-[-12deg] select-none object-contain opacity-[0.13] blur-[3px] lg:block dark:opacity-[0.18]"
        />

        {/* Floating animated dots */}
        {dots.map((dot, index) => (
          <span
            key={index}
            className="floating-dot absolute rounded-full opacity-50 dark:opacity-70"
            style={{
              left: dot.x,
              top: dot.y,
              width: dot.size,
              height: dot.size,
              backgroundColor: dot.color,
              animationDelay: `${dot.delay}s`,
              animationDuration: `${dot.duration}s`,
              boxShadow: `0 0 12px ${dot.color}55`,
            }}
          />
        ))}
      </div>

      {/* Centered login content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-center px-6 py-12 sm:px-12">
        <div className="login-card relative w-full max-w-[460px] rounded-3xl border border-[#E5E2D9] bg-white p-8 shadow-[0_20px_60px_rgba(32,35,43,0.08)] dark:border-[#363A49] dark:bg-[#1B1E28] sm:p-10">

          {/* Close login */}
          <Link
            to="/"
            replace
            aria-label="Close login and return to home"
            title="Close login"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] bg-[#F5F3ED] text-[#686D78] transition-all duration-200 hover:rotate-90 hover:border-[#6D56D2]/40 hover:bg-[#6D56D2]/10 hover:text-[#6D56D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-[#C0C4D0] dark:hover:text-[#B7A8FF] sm:right-6 sm:top-6"
          >
            <X size={18} strokeWidth={1.8} />
          </Link>

          {/* AgentPit logo */}
          <Link
            to="/"
            aria-label="AgentPit home"
            className="inline-block"
          >
            <img
              src={agentPitLightLogo}
              alt="AgentPit"
              className="h-10 w-auto dark:hidden"
            />

            <img
              src={agentPitDarkLogo}
              alt="AgentPit"
              className="hidden h-10 w-auto dark:block"
            />
          </Link>

          <h1 className="mt-8 text-3xl font-bold tracking-tight">
            Enter the arena
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
            Sign in to get a private workspace for your agents,
            policies and runs.
          </p>

          {/* Wallet sign in */}
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => run('wallet', signInWithWallet)}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#5B45BD] disabled:opacity-60"
          >
            <Wallet size={17} />

            {busy === 'wallet'
              ? 'Waiting for Freighter…'
              : 'Sign in with Freighter'}
          </button>

          {/* Guest sign in */}
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => run('guest', signInAsGuest)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3.5 text-sm font-bold transition-colors hover:border-[#6D56D2] disabled:opacity-60 dark:border-[#363A49]"
          >
            <UserRound size={17} />

            {busy === 'guest'
              ? 'Creating workspace…'
              : 'Continue as guest'}
          </button>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="mt-4 text-xs text-[#E5484D]"
            >
              {error}
            </p>
          )}

          {/* Divider */}
          <div className="mt-6 border-t border-[#E5E2D9] dark:border-[#363A49]" />

          {/* Security information */}
          <p className="mt-5 text-[11px] leading-5 text-[#686D78] dark:text-[#A6A8B5]">
            Signing in only proves you own the address. You sign a
            free message that is never sent to the network.
            AgentPit never sees your keys and cannot spend your
            funds: the single testnet payment is signed by the
            server. A guest workspace stays in this browser; a
            wallet keeps yours on any device.
          </p>
        </div>
      </div>
    </main>
  )
}

export default LoginPage