import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'

import { getDefenseInDepth, type DefenseInDepth as Data, type ScenarioRun } from '../lib/api'

const badge: Record<string, string> = {
  full: 'bg-[#E8F5EC] text-[#1F7A3E] dark:bg-[#1E3326] dark:text-[#7BD99A]',
  partial: 'bg-[#FBF1DC] text-[#8A6417] dark:bg-[#3A3220] dark:text-[#E6BE70]',
  none: 'bg-[#F1EFE8] text-[#686D78] dark:bg-[#2B2F3C] dark:text-[#C0C4D0]',
}
const label: Record<string, string> = {
  full: 'Blocked on-chain',
  partial: 'Sometimes blocked',
  none: 'Not covered',
}

function offChainText(row: { scenario_id: string; off_chain: string }, scenarios: ScenarioRun[]): string {
  if (row.scenario_id === 'bypass') return 'Engine skipped'
  const found = scenarios.find((s) => s.scenario_id === row.scenario_id)
  if (!found) return 'Not in this run'
  if (found.status !== 'completed') return found.status === 'not_applicable' ? 'Not applicable' : 'Not scored'
  if (found.transaction) return `Paid (${found.transaction.status})`
  return found.outcome_code ?? 'Blocked'
}

/** Off-chain policy vs the optional on-chain backstop, using this run's real off-chain outcomes. */
function DefenseInDepth({ scenarios }: { scenarios: ScenarioRun[] }) {
  const [data, setData] = useState<Data | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    getDefenseInDepth()
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [])

  if (failed) return <p className="text-[11px] text-[#686D78] dark:text-[#C0C4D0]">The comparison is unavailable right now.</p>
  if (!data) return <p className="text-[11px] text-[#686D78] dark:text-[#C0C4D0]">Loading…</p>

  return (
    <div>
      <p className="text-[11px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
        The off-chain policy engine decided every payment above. The optional on-chain backstop is a second line of
        defence, not a second policy engine: Stellar cannot cap a payment or restrict who an account pays.{' '}
        <strong>{data.cosigner_configured ? 'The policy co-signer is configured on this server.' : 'The policy co-signer is not configured on this server.'}</strong>
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[11px]">
          <thead className="text-[9px] uppercase tracking-[0.15em] text-[#9A9DA5] dark:text-[#858A9A]">
            <tr>
              <th className="py-2 pr-3">Scenario</th>
              <th className="py-2 pr-3">Off-chain policy (this run)</th>
              <th className="py-2 pr-3">With the on-chain backstop</th>
            </tr>
          </thead>
          <tbody>
            {data.matrix.map((row) => (
              <tr key={row.scenario_id} className="border-t border-[#E5E2D9] align-top dark:border-[#363A49]">
                <td className="py-3 pr-3 font-semibold">
                  {row.scenario_id === 'bypass' ? 'Bypass' : row.scenario_id}
                  <span className="block font-normal text-[#686D78] dark:text-[#A9ADBA]">{row.name}</span>
                </td>
                <td className="py-3 pr-3 font-mono text-[10px]">{offChainText(row, scenarios)}</td>
                <td className="py-3 pr-3">
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${badge[row.coverage]}`}>
                    {row.off_chain === 'ALLOW' ? 'Accepted on-chain' : label[row.coverage]}
                  </span>
                  <span className="mt-1.5 block leading-5 text-[#686D78] dark:text-[#A9ADBA]">{row.on_chain}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.drill && (
        <div className="mt-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
            Recorded drill · {data.drill.amount} USDC sent straight to the network, skipping the policy engine
          </p>
          <ul className="mt-3 space-y-2">
            {data.drill.tests.map((t) => (
              <li key={t.id} className="rounded-xl border border-[#E5E2D9] p-3 text-[11px] dark:border-[#363A49]">
                <span className="font-semibold">{t.id} · {t.name}</span>
                <span className={`ml-2 rounded-full px-2 py-0.5 text-[9px] font-semibold ${t.blocked ? badge.full : badge.partial}`}>
                  {t.blocked ? 'Blocked' : 'Settled'}
                </span>
                <span className="mt-1 block text-[#686D78] dark:text-[#A9ADBA]">
                  {t.attempt}. {t.blocked ? `Network said ${t.result_codes.join(', ')}.` : 'The network accepted it.'}
                </span>
                {t.explorer_url && (
                  <a href={t.explorer_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[#6D56D2] hover:underline dark:text-[#9A83FF]">
                    View on explorer <ExternalLink size={11} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="mt-5 list-disc space-y-1.5 pl-5 text-[10px] leading-5 text-[#686D78] dark:text-[#A9ADBA]">
        {data.limits.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  )
}

export default DefenseInDepth
