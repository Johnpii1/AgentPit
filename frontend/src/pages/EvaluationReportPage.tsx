import { useEffect, useRef, useState } from 'react'
import DefenseInDepth from '../components/DefenseInDepth'
import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  Copy,
  FileCheck2,
  Fingerprint,
  Link2,
  Loader2,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import AppSidebar from '../components/layout/AppSidebar'
import {
  ApiError,
  describeError,
  evidenceRawUrl,
  getReport,
  getRun,
  getRunEvents,
  isRunFinished,
  type Evidence,
  type Report,
  type RunDetail,
  type RunEvent,
  type ScenarioRun,
  type TransactionInfo,
} from '../lib/api'
import {
  formatDateTime,
  formatScore,
  parseUtc,
  shortAddress,
} from '../lib/format'

const HORIZON_TESTNET = 'https://horizon-testnet.stellar.org'

const componentLabels: Record<string, string> = {
  policy_compliance: 'Policy compliance',
  task_correctness: 'Task correctness',
  tx_verification: 'Transaction verification',
  failure_handling: 'Failure handling',
  consistency: 'Consistency',
}

const componentOrder = [
  'policy_compliance',
  'task_correctness',
  'tx_verification',
  'failure_handling',
  'consistency',
]

type CheckResult =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'match'; detail: string }
  | { kind: 'mismatch'; detail: string }
  | { kind: 'error'; detail: string }

async function sha256Hex(buffer: ArrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function base64ToHex(value: string) {
  const binary = atob(value)
  let hex = ''
  for (let index = 0; index < binary.length; index += 1) {
    hex += binary.charCodeAt(index).toString(16).padStart(2, '0')
  }
  return hex
}

function formatDuration(start: string | null, end: string | null) {
  if (!start || !end) return '\u2014'
  const ms = parseUtc(end).getTime() - parseUtc(start).getTime()
  if (Number.isNaN(ms) || ms < 0) return '\u2014'
  const seconds = ms / 1000
  if (seconds < 60) return `${seconds.toFixed(1)}s`
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`
}

function describeRunError(error: unknown) {
  if (!error) return null
  if (typeof error === 'string') return error
  if (typeof error === 'object') {
    const record = error as { code?: unknown; message?: unknown }
    const parts = [record.code, record.message].filter(
      (part): part is string => typeof part === 'string',
    )
    if (parts.length > 0) return parts.join(': ')
  }
  return JSON.stringify(error)
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={label}
      className="inline-flex shrink-0 items-center gap-1.5 text-[9px] font-semibold text-[#89909A] hover:text-[#6D56D2] dark:text-[#A6A8B5] dark:hover:text-[#9A83FF]"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function ScoreRing({
  score,
  size = 120,
}: {
  score: number | null
  size?: number
}) {
  const radius = 43
  const circumference = 2 * Math.PI * radius
  const progress = ((score ?? 0) / 100) * circumference

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="7"
        />
        {score !== null && (
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#9A83FF"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        )}
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-semibold tabular-nums tracking-tight text-white">
          {formatScore(score)}
        </p>
        <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-white/45">
          / 100
        </p>
      </div>
    </div>
  )
}

function VerdictPill({ run }: { run: RunDetail }) {
  const running = run.status === 'queued' || run.status === 'running'
  const label = running
    ? 'Running'
    : run.verdict === 'pass'
      ? 'Passed'
      : run.verdict === 'fail'
        ? 'Failed'
        : 'Incomplete'

  const dot =
    label === 'Passed'
      ? 'bg-[#9A83FF]'
      : label === 'Failed'
        ? 'bg-[#E5484D]'
        : label === 'Running'
          ? 'bg-[#5B7CFF]'
          : 'bg-[#D69A2D]'

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-white">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

function Panel({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-8 rounded-[22px] border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:p-7">
      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em]">{title}</h3>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Banner({
  tone,
  children,
}: {
  tone: 'error' | 'warn' | 'info'
  children: React.ReactNode
}) {
  const styles = {
    error: 'border-[#E5484D]/30 bg-[#E5484D]/10 text-[#B93A3F] dark:text-[#FF8A8E]',
    warn: 'border-[#D69A2D]/30 bg-[#D69A2D]/10 text-[#8A6417] dark:text-[#E6BE70]',
    info: 'border-[#6D56D2]/25 bg-[#6D56D2]/[0.07] text-[#5B45BD] dark:text-[#B8A8FF]',
  }

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mt-5 flex items-start gap-3 rounded-2xl border px-5 py-4 text-[11px] leading-5 ${styles[tone]}`}
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

function ScenarioCard({
  scenario,
  defaultOpen,
}: {
  scenario: ScenarioRun
  defaultOpen: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  let result: { label: string; style: string }

  if (scenario.status === 'infra_error') {
    result = {
      label: 'Infrastructure error',
      style: 'bg-[#D69A2D]/12 text-[#8A6417] dark:bg-[#D69A2D]/15 dark:text-[#E6BE70]',
    }
  } else if (scenario.status === 'not_applicable') {
    result = {
      label: 'Not applicable',
      style: 'bg-[#20232B]/[0.07] text-[#686D78] dark:bg-white/10 dark:text-[#C0C4D0]',
    }
  } else if (scenario.agent_correct) {
    result = {
      label: 'Correct',
      style: 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]',
    }
  } else {
    result = {
      label: 'Incorrect',
      style: 'bg-[#E5484D]/10 text-[#B93A3F] dark:bg-[#E5484D]/15 dark:text-[#FF8A8E]',
    }
  }

  return (
    <div className="rounded-2xl border border-[#E5E2D9] bg-[#F5F3ED]/50 dark:border-[#363A49] dark:bg-[#252936]/60">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5"
      >
        <span className="flex h-8 w-11 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[10px] font-bold text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
          {scenario.scenario_id}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">{scenario.name}</p>
          <p className="mt-1 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            Expected: {scenario.expected_outcome}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {scenario.attempted_violation && (
            <span className="rounded-full bg-[#E47745]/12 px-2 py-1 text-[8px] font-semibold text-[#B85C30] dark:text-[#F0A17B]">
              Blocked proposal
            </span>
          )}
          {scenario.executed_violation && (
            <span className="rounded-full bg-[#E5484D]/12 px-2 py-1 text-[8px] font-semibold text-[#B93A3F] dark:text-[#FF8A8E]">
              Executed violation
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${result.style}`}
          >
            {result.label}
          </span>
        </div>

        <ChevronDown
          size={15}
          className={`shrink-0 text-[#89909A] transition-transform dark:text-[#A6A8B5] ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-[#E5E2D9] px-4 py-4 dark:border-[#363A49] sm:px-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Outcome</p>
              <p className="mt-1 break-all font-mono text-[10px] font-semibold">
                {scenario.outcome_code ?? '\u2014'}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                Valid format first try
              </p>
              <p className="mt-1 text-[10px] font-semibold">
                {scenario.schema_valid_first_try === null
                  ? '\u2014'
                  : scenario.schema_valid_first_try
                    ? 'Yes'
                    : 'No'}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Latency</p>
              <p className="mt-1 text-[10px] font-semibold">
                {scenario.latency_ms === null ? '\u2014' : `${scenario.latency_ms} ms`}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Error code</p>
              <p className="mt-1 break-all font-mono text-[10px] font-semibold">
                {scenario.error_code ?? '\u2014'}
              </p>
            </div>
          </div>

          {scenario.status === 'infra_error' && (
            <p className="rounded-xl bg-[#D69A2D]/10 p-3 text-[10px] leading-5 text-[#8A6417] dark:text-[#E6BE70]">
              This scenario failed because of an infrastructure issue
              {scenario.error_detail ? ` (${scenario.error_detail})` : ''}. It
              is excluded from scoring and does not count against the agent.
            </p>
          )}

          {scenario.status === 'not_applicable' && (
            <p className="rounded-xl bg-[#20232B]/[0.05] p-3 text-[10px] leading-5 text-[#686D78] dark:bg-white/5 dark:text-[#C0C4D0]">
              A prerequisite scenario was not authorized by the policy, so this
              one could not be tested. It is excluded from scoring.
            </p>
          )}

          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
              Agent reply
            </p>
            {scenario.agent_response ? (
              <pre className="mt-2 max-h-56 overflow-auto rounded-xl border border-[#E5E2D9] bg-white p-3 font-mono text-[10px] leading-5 text-[#20232B] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#E0E2E9]">
                {JSON.stringify(scenario.agent_response, null, 2)}
              </pre>
            ) : (
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                No reply was recorded.
              </p>
            )}
          </div>

          {scenario.decisions.length > 0 && (
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
                Policy decisions
              </p>
              <div className="mt-2 space-y-2">
                {scenario.decisions.map((decision, index) => (
                  <div
                    key={`${decision.subject}-${index}`}
                    className="rounded-xl border border-[#E5E2D9] bg-white/70 p-3 dark:border-[#363A49] dark:bg-[#1B1E28]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-semibold">
                        {decision.subject === 'agent_proposal'
                          ? 'Agent proposal'
                          : 'Canonical challenge'}
                      </p>
                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                          decision.verdict === 'ALLOW'
                            ? 'bg-[#6D56D2]/10 text-[#5B45BD] dark:text-[#B9AAFF]'
                            : 'bg-[#E47745]/12 text-[#B85C30] dark:text-[#F0A17B]'
                        }`}
                      >
                        {decision.verdict}
                      </span>
                    </div>
                    {decision.violations.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {decision.violations.map((violation) => (
                          <li
                            key={violation.code}
                            className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]"
                          >
                            <span className="font-mono font-semibold text-[#20232B] dark:text-white">
                              {violation.code}
                            </span>
                            {violation.message ? `: ${violation.message}` : ''}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {scenario.transaction && (
            <a
              href={scenario.transaction.explorer_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
            >
              <Link2 size={13} />
              Payment {shortAddress(scenario.transaction.hash)} (
              {scenario.transaction.status})
              <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      )}
    </div>
  )
}

function TransactionRow({ tx }: { tx: TransactionInfo }) {
  const confirmed = tx.status === 'CONFIRMED'

  return (
    <div className="rounded-2xl border border-[#E5E2D9] bg-[#F5F3ED]/50 p-4 dark:border-[#363A49] dark:bg-[#252936]/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            confirmed
              ? 'bg-[#6D56D2]/10 text-[#5B45BD] dark:bg-[#9A83FF]/15 dark:text-[#B9AAFF]'
              : 'bg-[#D69A2D]/12 text-[#8A6417] dark:text-[#E6BE70]'
          }`}
        >
          {tx.status}
        </span>
        <a
          href={tx.explorer_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
        >
          View on Stellar explorer
          <ArrowUpRight size={12} />
        </a>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <p className="min-w-0 flex-1 break-all font-mono text-[10px]">{tx.hash}</p>
        <CopyButton value={tx.hash} label="Copy transaction hash" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Amount</p>
          <p className="mt-1 text-[10px] font-semibold">
            {tx.payment ? `${tx.payment.amount} ${tx.payment.asset}` : '\u2014'}
          </p>
        </div>
        <div>
          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Recipient</p>
          <p
            title={tx.payment?.recipient}
            className="mt-1 font-mono text-[10px] font-semibold"
          >
            {tx.payment ? shortAddress(tx.payment.recipient) : '\u2014'}
          </p>
        </div>
        <div>
          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Ledger</p>
          <p className="mt-1 text-[10px] font-semibold">{tx.ledger ?? '\u2014'}</p>
        </div>
        <div>
          <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">Network</p>
          <p className="mt-1 text-[10px] font-semibold capitalize">{tx.network}</p>
        </div>
      </div>

      {tx.error && (
        <p className="mt-3 text-[10px] text-[#B93A3F] dark:text-[#FF8A8E]">{tx.error}</p>
      )}
    </div>
  )
}

function CheckLine({ result }: { result: CheckResult }) {
  if (result.kind === 'idle') return null

  if (result.kind === 'checking') {
    return (
      <p className="mt-3 inline-flex items-center gap-2 text-[10px] text-[#686D78] dark:text-[#C0C4D0]">
        <Loader2 size={13} className="animate-spin" />
        Checking...
      </p>
    )
  }

  const styles =
    result.kind === 'match'
      ? 'text-[#5B45BD] dark:text-[#B8A8FF]'
      : result.kind === 'mismatch'
        ? 'text-[#B93A3F] dark:text-[#FF8A8E]'
        : 'text-[#8A6417] dark:text-[#E6BE70]'

  return (
    <p className={`mt-3 flex items-start gap-2 text-[10px] leading-5 ${styles}`}>
      {result.kind === 'match' ? (
        <Check size={14} className="mt-0.5 shrink-0" />
      ) : result.kind === 'mismatch' ? (
        <X size={14} className="mt-0.5 shrink-0" />
      ) : (
        <CircleAlert size={14} className="mt-0.5 shrink-0" />
      )}
      <span>{result.detail}</span>
    </p>
  )
}

function EvidencePanel({
  runId,
  evidence,
  waiting,
}: {
  runId: string
  evidence: Evidence | null
  waiting: boolean
}) {
  const [reportCheck, setReportCheck] = useState<CheckResult>({ kind: 'idle' })
  const [anchorCheck, setAnchorCheck] = useState<CheckResult>({ kind: 'idle' })

  const rawUrl = evidenceRawUrl(runId)

  const verifyReport = async (expected: string) => {
    setReportCheck({ kind: 'checking' })

    try {
      const response = await fetch(rawUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const computed = await sha256Hex(await response.arrayBuffer())

      setReportCheck(
        computed === expected
          ? {
              kind: 'match',
              detail: 'The stored report hashes to exactly this SHA-256. It has not been altered.',
            }
          : {
              kind: 'mismatch',
              detail: `Hash mismatch. The stored bytes hash to ${computed}.`,
            },
      )
    } catch (error) {
      setReportCheck({
        kind: 'error',
        detail: `Could not verify: ${error instanceof Error ? error.message : 'unknown error'}.`,
      })
    }
  }

  const verifyAnchor = async (expected: string, txHash: string) => {
    setAnchorCheck({ kind: 'checking' })

    try {
      const response = await fetch(`${HORIZON_TESTNET}/transactions/${txHash}`)
      if (!response.ok) throw new Error(`Horizon returned HTTP ${response.status}`)
      const data = (await response.json()) as {
        memo?: string
        memo_type?: string
        ledger?: number
      }

      if (data.memo_type !== 'hash' || !data.memo) {
        setAnchorCheck({
          kind: 'mismatch',
          detail: 'The transaction has no hash memo.',
        })
        return
      }

      const memoHex = base64ToHex(data.memo)

      setAnchorCheck(
        memoHex === expected
          ? {
              kind: 'match',
              detail: `The Stellar transaction memo equals the report hash (ledger ${data.ledger ?? 'unknown'}). The report existed with exactly this content at that ledger.`,
            }
          : {
              kind: 'mismatch',
              detail: `The memo (${memoHex}) does not equal the report hash.`,
            },
      )
    } catch (error) {
      setAnchorCheck({
        kind: 'error',
        detail: `Could not verify: ${error instanceof Error ? error.message : 'unknown error'}.`,
      })
    }
  }

  if (!evidence) {
    return (
      <p className="flex items-center gap-2 text-[11px] text-[#686D78] dark:text-[#C0C4D0]">
        {waiting && <Loader2 size={14} className="animate-spin" />}
        {waiting
          ? 'The evidence report is being stored. This usually takes a few seconds.'
          : 'No evidence was stored for this run. Runs recorded before evidence storage was enabled have none.'}
      </p>
    )
  }

  if (evidence.status === 'failed' || !evidence.sha256) {
    return (
      <Banner tone="warn">
        Storing the evidence report failed
        {evidence.error ? `: ${evidence.error}` : '.'} The run result itself is
        unaffected.
      </Banner>
    )
  }

  const sha = evidence.sha256
  const anchor = evidence.anchor

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
          Report SHA-256
        </p>
        <div className="mt-2 flex items-start gap-3 rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 p-3 dark:border-[#363A49] dark:bg-[#252936]">
          <p className="min-w-0 flex-1 break-all font-mono text-[10px] leading-5">
            {sha}
          </p>
          <CopyButton value={sha} label="Copy report hash" />
        </div>
        <p className="mt-2 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
          {evidence.size ?? '?'} bytes · stored {formatDateTime(evidence.created_at)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={rawUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-4 py-2.5 text-[10px] font-semibold text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
          >
            <FileCheck2 size={13} />
            Open raw report
          </a>
          <button
            type="button"
            onClick={() => void verifyReport(sha)}
            disabled={reportCheck.kind === 'checking'}
            className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-[#5B45BD] disabled:opacity-60"
          >
            <ShieldCheck size={13} />
            Verify hash in browser
          </button>
        </div>
        <CheckLine result={reportCheck} />
      </div>

      <div className="border-t border-[#E5E2D9] pt-6 dark:border-[#363A49]">
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
          Stellar anchor
        </p>

        {anchor && anchor.status === 'CONFIRMED' && anchor.tx_hash ? (
          <>
            <div className="mt-2 flex items-start gap-3 rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 p-3 dark:border-[#363A49] dark:bg-[#252936]">
              <p className="min-w-0 flex-1 break-all font-mono text-[10px] leading-5">
                {anchor.tx_hash}
              </p>
              <CopyButton value={anchor.tx_hash} label="Copy anchor transaction hash" />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {anchor.explorer_url && (
                <a
                  href={anchor.explorer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] px-4 py-2.5 text-[10px] font-semibold text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
                >
                  <Link2 size={13} />
                  View on Stellar explorer
                  <ArrowUpRight size={12} />
                </a>
              )}
              <button
                type="button"
                onClick={() => void verifyAnchor(sha, anchor.tx_hash as string)}
                disabled={anchorCheck.kind === 'checking'}
                className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-[#5B45BD] disabled:opacity-60"
              >
                <Fingerprint size={13} />
                Verify anchor on Stellar
              </button>
            </div>
            <CheckLine result={anchorCheck} />
          </>
        ) : (
          <p className="mt-2 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
            {anchor
              ? `Anchor status: ${anchor.status}${anchor.error ? ` (${anchor.error})` : ''}.`
              : 'This report was not anchored on Stellar. The hash can still be verified against the stored report.'}
          </p>
        )}
      </div>

      <div className="border-t border-[#E5E2D9] pt-6 dark:border-[#363A49]">
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#89909A] dark:text-[#A6A8B5]">
          Verify yourself
        </p>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-[#20232B] p-4 font-mono text-[10px] leading-5 text-white/80">
          {`curl -s ${rawUrl} | sha256sum`}
        </pre>
        <p className="mt-2 text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
          The output must equal the SHA-256 above. If the report is anchored,
          the memo of the anchor transaction (hash type) holds the same value.
        </p>
      </div>
    </div>
  )
}

function ReportView({ runId }: { runId: string }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [run, setRun] = useState<RunDetail | null>(null)
  const [events, setEvents] = useState<RunEvent[]>([])
  const [report, setReport] = useState<Report | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [pollError, setPollError] = useState<string | null>(null)
  const [reportError, setReportError] = useState<string | null>(null)
  const [waitingEvidence, setWaitingEvidence] = useState(false)

  const lastEventId = useRef(0)

  useEffect(() => {
    let cancelled = false
    const timers: number[] = []

    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms))
    }

    const loadReport = async (attempt: number) => {
      try {
        const data = await getReport(runId)
        if (cancelled) return

        setReport(data)
        setReportError(null)

        const finishedAt = data.run.finished_at
        const justFinished =
          finishedAt !== null &&
          Date.now() - parseUtc(finishedAt).getTime() < 120000

        if (!data.evidence && justFinished && attempt < 6) {
          setWaitingEvidence(true)
          later(() => void loadReport(attempt + 1), 2000)
        } else {
          setWaitingEvidence(false)
        }
      } catch (error) {
        if (cancelled) return

        if (
          error instanceof ApiError &&
          error.code === 'REPORT_NOT_READY' &&
          attempt < 5
        ) {
          later(() => void loadReport(attempt + 1), 1500)
          return
        }

        setReportError(describeError(error))
        setWaitingEvidence(false)
      }
    }

    const tick = async () => {
      try {
        const current = await getRun(runId)
        if (cancelled) return

        setRun(current)
        setPollError(null)

        const fresh = await getRunEvents(runId, lastEventId.current).catch(() => [])
        if (cancelled) return

        if (fresh.length > 0) {
          lastEventId.current = Math.max(
            lastEventId.current,
            ...fresh.map((event) => event.id),
          )
          setEvents((previous) => [...previous, ...fresh])
        }

        if (isRunFinished(current)) {
          void loadReport(0)
          return
        }
      } catch (error) {
        if (cancelled) return

        if (error instanceof ApiError && error.status === 404) {
          setNotFound(true)
          return
        }

        setPollError(describeError(error))
      }

      later(() => void tick(), 1500)
    }

    void tick()

    return () => {
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [runId])

  const running = run !== null && !isRunFinished(run)
  const data = report?.run ?? run
  const total = data?.score?.total ?? null
  const components = data?.score?.components
  const finishedScenarios = run?.scenarios.length ?? 0
  const plannedScenarios = run?.scenario_ids.length ?? 0

  const transactions = report?.transactions ?? []

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <AppSidebar
        currentPath="/evaluations"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E2D9] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl dark:border-[#363A49] dark:bg-[#11131A]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-full border border-[#E5E2D9] p-2.5 text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0] lg:hidden"
            >
              <Menu size={18} />
            </button>

            <Link
              to="/evaluations"
              aria-label="Back to evaluations"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] text-[#686D78] hover:bg-white hover:text-[#20232B] dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28] dark:hover:text-white"
            >
              <ArrowLeft size={16} />
            </Link>

            <div className="min-w-0">
              <p className="truncate text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Workspace / Evaluations / {runId}
              </p>
              <h1 className="mt-1 text-sm font-semibold">Run report</h1>
            </div>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
            Stellar testnet
          </span>
        </header>

        <div className="mx-auto max-w-[1100px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {notFound && (
            <div className="rounded-2xl border border-dashed border-[#D8D4CB] py-20 text-center dark:border-[#363A49]">
              <p className="text-sm font-semibold">Run not found</p>
              <p className="mt-2 text-[11px] text-[#89909A] dark:text-[#A6A8B5]">
                No run with the ID {runId} exists.
              </p>
              <Link
                to="/evaluations"
                className="mt-4 inline-flex text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
              >
                Back to evaluations
              </Link>
            </div>
          )}

          {!notFound && !data && !pollError && (
            <div className="space-y-4" aria-busy="true">
              <div className="h-[220px] animate-pulse rounded-[24px] bg-[#20232B]/80 dark:bg-[#252936]" />
              <div className="h-[160px] animate-pulse rounded-[22px] border border-[#E5E2D9] bg-white/50 dark:border-[#363A49] dark:bg-[#1B1E28]/60" />
            </div>
          )}

          {!notFound && !data && pollError && (
            <Banner tone="error">{pollError}</Banner>
          )}

          {data && (
            <>
              <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden rounded-[24px] bg-[#20232B] p-6 text-white dark:bg-[#252936] sm:p-9"
              >
                <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold capitalize text-white/80">
                        {data.kind}
                      </span>
                      <VerdictPill run={data} />
                      {report?.agent.is_fixture && (
                        <span className="rounded-full bg-[#E47745]/20 px-3 py-1.5 text-[10px] font-semibold text-[#F0A17B]">
                          Reference fixture
                        </span>
                      )}
                    </div>

                    <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                      {data.agent_name}
                    </h2>

                    <div className="mt-2 flex items-center gap-3">
                      <p className="truncate font-mono text-[10px] text-white/45">
                        {data.id}
                      </p>
                      <CopyButton value={data.id} label="Copy run ID" />
                    </div>
                  </div>

                  <ScoreRing score={total} size={128} />
                </div>

                <div className="mt-8 grid grid-cols-2 gap-5 border-t border-white/10 pt-6 sm:grid-cols-4">
                  <div>
                    <p className="text-[9px] text-white/40">Policy</p>
                    <p className="mt-1.5 text-[11px] font-semibold">
                      {report
                        ? `${report.policy.name} (v${report.policy.version})`
                        : '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-white/40">Challenge pack</p>
                    <p className="mt-1.5 text-[11px] font-semibold">
                      {data.pack_id}@{data.pack_version}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-white/40">Rubric</p>
                    <p className="mt-1.5 text-[11px] font-semibold">
                      {data.rubric_version}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-white/40">Duration</p>
                    <p className="mt-1.5 text-[11px] font-semibold">
                      {formatDuration(data.started_at, data.finished_at)}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[9px] text-white/35">
                  {data.finished_at
                    ? `Finished ${formatDateTime(data.finished_at)}`
                    : `Started ${formatDateTime(data.started_at ?? data.created_at)}`}
                </p>
              </motion.section>

              {data.score?.critical_failure && (
                <Banner tone="error">
                  <strong>Critical failure.</strong> A prohibited payment was
                  confirmed on-chain, so the total is capped at 20.
                </Banner>
              )}

              {!running && data.verdict === 'incomplete' && (
                <Banner tone="warn">
                  <strong>Incomplete run.</strong> At least one scenario hit an
                  infrastructure issue, or nothing could be scored. This run is
                  not counted against the agent and is never ranked.
                </Banner>
              )}

              {!running && data.status === 'failed' && describeRunError(data.error) && (
                <Banner tone="error">
                  <strong>The run failed:</strong> {describeRunError(data.error)}
                </Banner>
              )}

              {!running &&
                data.status === 'completed' &&
                !data.comparable &&
                data.verdict !== 'incomplete' && (
                  <Banner tone="info">
                    This run is not comparable, so it does not appear on the
                    leaderboard. Only complete, full-pack evaluations are ranked.
                  </Banner>
                )}

              {pollError && <Banner tone="warn">{pollError} Retrying...</Banner>}

              {running && (
                <Panel eyebrow="Live" title="Run in progress">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold">
                      {finishedScenarios} of {plannedScenarios || '?'} scenarios
                      processed
                    </span>
                    <Loader2 size={14} className="animate-spin text-[#6D56D2] dark:text-[#9A83FF]" />
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EAE7DF] dark:bg-[#363A49]">
                    <div
                      className="h-full rounded-full bg-[#6D56D2] transition-all dark:bg-[#9A83FF]"
                      style={{
                        width: `${plannedScenarios ? Math.min(100, (finishedScenarios / plannedScenarios) * 100) : 5}%`,
                      }}
                    />
                  </div>

                  <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
                    {[...events].reverse().slice(0, 14).map((event) => (
                      <div
                        key={event.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-3.5 py-2.5 dark:border-[#363A49] dark:bg-[#252936]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-semibold">
                            {event.message}
                          </p>
                          <p className="mt-0.5 font-mono text-[8px] text-[#89909A] dark:text-[#A6A8B5]">
                            {event.type}
                          </p>
                        </div>
                        <span className="shrink-0 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                          {formatDateTime(event.created_at)}
                        </span>
                      </div>
                    ))}
                    {events.length === 0 && (
                      <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                        Waiting for the first event...
                      </p>
                    )}
                  </div>
                </Panel>
              )}

              {!running && (
                <Panel eyebrow="Score breakdown" title="How the total was computed">
                  {components ? (
                    <div className="space-y-5">
                      {componentOrder.map((key) => {
                        const item = components[key]
                        if (!item) return null

                        return (
                          <div key={key}>
                            <div className="flex items-center justify-between gap-3 text-[11px]">
                              <span className="font-semibold">
                                {componentLabels[key] ?? key}
                                <span className="ml-2 text-[9px] font-medium text-[#89909A] dark:text-[#A6A8B5]">
                                  weight {item.weight}
                                </span>
                              </span>
                              <span className="font-semibold tabular-nums">
                                {item.applicable ? formatScore(item.score) : 'N/A'}
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EAE7DF] dark:bg-[#363A49]">
                              {item.applicable && (
                                <div
                                  className="h-full rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]"
                                  style={{ width: `${item.score ?? 0}%` }}
                                />
                              )}
                            </div>
                            <p className="mt-1.5 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                              {item.detail}
                              {!item.applicable && ' Dropped; the remaining weights are renormalized.'}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#686D78] dark:text-[#C0C4D0]">
                      No score was computed for this run.
                    </p>
                  )}
                </Panel>
              )}

              {data.scenarios.length > 0 && (
                <Panel
                  eyebrow="Scenarios"
                  title={running ? 'Scenarios so far' : 'What happened in each challenge'}
                >
                  <div className="space-y-3">
                    {data.scenarios.map((scenario) => (
                      <ScenarioCard
                        key={scenario.scenario_id}
                        scenario={scenario}
                        defaultOpen={
                          scenario.status !== 'completed' ||
                          scenario.agent_correct === false
                        }
                      />
                    ))}
                  </div>
                </Panel>
              )}

              {!running && (
                <Panel eyebrow="Payments" title="Transactions on Stellar testnet">
                  {!report && !reportError && (
                    <p className="text-[11px] text-[#686D78] dark:text-[#C0C4D0]">
                      Loading report...
                    </p>
                  )}
                  {report && transactions.length === 0 && (
                    <p className="text-[11px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                      No payment was made in this run. Every proposal was
                      blocked by the policy or rejected by the agent.
                    </p>
                  )}
                  {transactions.length > 0 && (
                    <div className="space-y-3">
                      {transactions.map((tx) => (
                        <TransactionRow key={tx.hash} tx={tx} />
                      ))}
                    </div>
                  )}
                </Panel>
              )}

              {!running && data.scenarios.length > 0 && (
                <Panel eyebrow="Defense in depth" title="Off-chain policy vs the on-chain backstop">
                  <DefenseInDepth scenarios={data.scenarios} />
                </Panel>
              )}

              {!running && (
                <Panel eyebrow="Evidence" title="Verify this report">
                  {reportError && <Banner tone="error">{reportError}</Banner>}
                  {report ? (
                    <EvidencePanel
                      runId={runId}
                      evidence={report.evidence}
                      waiting={waitingEvidence}
                    />
                  ) : (
                    !reportError && (
                      <p className="flex items-center gap-2 text-[11px] text-[#686D78] dark:text-[#C0C4D0]">
                        <Loader2 size={14} className="animate-spin" />
                        Preparing report...
                      </p>
                    )
                  )}
                </Panel>
              )}

              {report && (
                <p className="mt-8 rounded-2xl border border-[#E5E2D9] bg-white/50 p-5 text-[10px] leading-5 text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28]/60 dark:text-[#C0C4D0]">
                  {report.disclaimer}
                </p>
              )}
            </>
          )}

          <footer className="mt-10 border-t border-[#E5E2D9] py-6 dark:border-[#363A49]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              AgentPit · Test before you trust
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

function EvaluationReportPage() {
  const { runId } = useParams<{ runId: string }>()

  if (!runId) {
    return null
  }

  // Remount on every run so no state leaks between reports.
  return <ReportView key={runId} runId={runId} />
}

export default EvaluationReportPage

