import { useCallback, useEffect, useState } from 'react'
import { Check, ShieldAlert, X } from 'lucide-react'

import { useAuth } from '../lib/AuthContext'
import {
  ApiError,
  decideApproval,
  describeError,
  getPendingApprovals,
  type Approval,
} from '../lib/api'

const POLL_MS = 2000

function short(address: string) {
  return address.length > 14 ? `${address.slice(0, 6)}…${address.slice(-6)}` : address
}

function secondsLeft(iso: string, now: number) {
  return Math.max(0, Math.round((new Date(iso).getTime() - now) / 1000))
}

/**
 * Shows a card on any page when a payment from one of YOUR runs is waiting for a human decision.
 * The server only returns approvals for runs the signed-in person started, so only they can decide.
 * Polling stops completely when nobody is signed in.
 */
function ApprovalWatcher() {
  const [pending, setPending] = useState<Approval[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const signedIn = useAuth().user !== null
  const [now, setNow] = useState(() => Date.now())

  const refresh = useCallback(async () => {
    if (!signedIn) {
      setPending((current) => (current.length ? [] : current))
      return
    }
    try {
      setPending(await getPendingApprovals())
    } catch {
      /* transient network error: try again on the next tick */
    }
  }, [signedIn])

  useEffect(() => {
    const first = window.setTimeout(() => void refresh(), 0)
    const poll = window.setInterval(() => {
      if (!document.hidden) void refresh()
    }, POLL_MS)
    const tick = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(poll)
      window.clearInterval(tick)
    }
  }, [refresh])

  const decide = async (approval: Approval, action: 'approve' | 'deny') => {
    if (busyId) return
    setBusyId(approval.id)
    setError(null)
    try {
      await decideApproval(approval.id, action)
      setPending((current) => current.filter((item) => item.id !== approval.id))
    } catch (err) {
      if (err instanceof ApiError && err.code === 'APPROVAL_ALREADY_DECIDED') {
        setPending((current) => current.filter((item) => item.id !== approval.id))
      } else {
        setError(describeError(err))
      }
    } finally {
      setBusyId(null)
    }
  }

  if (pending.length === 0) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3"
      role="alertdialog"
      aria-live="assertive"
      aria-label="Payment approval needed"
    >
      {pending.map((approval) => {
        const left = secondsLeft(approval.expires_at, now)
        const busy = busyId === approval.id
        return (
          <div
            key={approval.id}
            className="rounded-2xl border border-[#E47745]/40 bg-white p-4 text-[#20232B] shadow-[0_20px_60px_rgba(32,35,43,0.22)] dark:bg-[#1B1E28] dark:text-white"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E47745]/15 text-[#E47745]">
                <ShieldAlert size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">Approve this payment?</p>
                <p className="mt-1 text-xs leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                  Policy allows it, and your policy asks a person to decide first.
                </p>
              </div>
            </div>

            <dl className="mt-3 space-y-1.5 rounded-xl bg-[#F5F3ED] p-3 text-xs dark:bg-[#252936]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#89909A] dark:text-[#A6A8B5]">Amount</dt>
                <dd className="font-semibold">
                  {approval.amount} {approval.asset}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#89909A] dark:text-[#A6A8B5]">To</dt>
                <dd className="font-mono">{short(approval.recipient)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#89909A] dark:text-[#A6A8B5]">Run</dt>
                <dd className="font-mono">{approval.run_id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#89909A] dark:text-[#A6A8B5]">Expires in</dt>
                <dd className="font-semibold tabular-nums">{left}s</dd>
              </div>
            </dl>

            {error && <p className="mt-2 text-[11px] text-[#E5484D]">{error}</p>}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => decide(approval, 'approve')}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#5B45BD] disabled:opacity-60"
              >
                <Check size={14} /> Approve
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => decide(approval, 'deny')}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E5E2D9] px-4 py-2.5 text-xs font-bold transition-colors hover:border-[#E5484D] hover:text-[#E5484D] disabled:opacity-60 dark:border-[#363A49]"
              >
                <X size={14} /> Deny
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default ApprovalWatcher
