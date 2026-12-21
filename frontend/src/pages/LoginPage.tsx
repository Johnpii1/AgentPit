import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { UserRound, Wallet } from 'lucide-react'

import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'
import { describeError } from '../lib/api'
import { useAuth } from '../lib/AuthContext'

function LoginPage() {
  const { user, signInWithWallet, signInAsGuest } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState<'wallet' | 'guest' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const from = (location.state as { from?: string } | null)?.from || '/dashboard'

  if (user) return <Navigate to={from} replace />

  const run = async (kind: 'wallet' | 'guest', action: () => Promise<void>) => {
    setBusy(kind)
    setError(null)
    try {
      await action()
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error && !('status' in err) ? err.message : describeError(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F3ED] px-4 py-10 text-[#20232B] dark:bg-[#11131A] dark:text-white">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E2D9] bg-white p-8 shadow-[0_20px_60px_rgba(32,35,43,0.08)] dark:border-[#363A49] dark:bg-[#1B1E28]">
        <Link to="/" className="inline-block">
          <img src={agentPitLightLogo} alt="AgentPit" className="h-9 w-auto dark:hidden" />
          <img src={agentPitDarkLogo} alt="AgentPit" className="hidden h-9 w-auto dark:block" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold">Enter the arena</h1>
        <p className="mt-2 text-sm leading-6 text-[#686D78] dark:text-[#C0C4D0]">
          Sign in to get a private workspace for your agents, policies and runs.
        </p>

        <button
          type="button"
          disabled={busy !== null}
          onClick={() => run('wallet', signInWithWallet)}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#5B45BD] disabled:opacity-60"
        >
          <Wallet size={16} />
          {busy === 'wallet' ? 'Waiting for Freighter…' : 'Sign in with Freighter'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => run('guest', signInAsGuest)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#E5E2D9] px-5 py-3 text-sm font-bold transition-colors hover:border-[#6D56D2] disabled:opacity-60 dark:border-[#363A49]"
        >
          <UserRound size={16} />
          {busy === 'guest' ? 'Creating workspace…' : 'Continue as guest'}
        </button>

        {error && (
          <p role="alert" className="mt-4 text-xs text-[#E5484D]">
            {error}
          </p>
        )}

        <p className="mt-6 text-[11px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
          Signing in only proves you own the address. You sign a free message that is never sent to the network.
          AgentPit never sees your keys and cannot spend your funds: the single testnet payment is signed by the
          server. A guest workspace stays in this browser; a wallet keeps yours on any device.
        </p>
      </div>
    </main>
  )
}

export default LoginPage
