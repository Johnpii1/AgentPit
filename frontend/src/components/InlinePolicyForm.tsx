import { useState } from 'react'
import { Loader2, ShieldCheck } from 'lucide-react'

import { createPolicy, describeError, type Policy, type PolicyInput } from '../lib/api'

const AMOUNT_PATTERN = /^\d+(\.\d{1,7})?$/
const STELLAR_KEY_PATTERN = /^G[A-Z2-7]{55}$/

type FormErrors = Partial<
  Record<'name' | 'assets' | 'perPayment' | 'budget' | 'approval' | 'recipients', string>
>

function splitList(value: string) {
  return Array.from(new Set(value.split(/[\s,]+/).filter(Boolean)))
}

function isPositiveAmount(value: string) {
  return AMOUNT_PATTERN.test(value) && Number(value) > 0
}

const inputClass =
  'w-full rounded-xl border border-[#E5E2D9] bg-white px-4 py-3 text-xs text-[#20232B] outline-none transition-all placeholder:text-[#A0A3AA] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-white dark:placeholder:text-[#85899A] dark:focus:border-[#9A83FF]'

const labelClass = 'mb-1.5 block text-[10px] font-semibold text-[#20232B] dark:text-[#E0E2E9]'
const helpClass = 'mt-1.5 text-[9px] leading-4 text-[#89909A] dark:text-[#A6A8B5]'
const errorClass = 'mt-1.5 text-[10px] text-[#E5484D]'

type Props = {
  /** Recipient addresses to prefill, taken from the workspace default policy. */
  suggestedRecipients: string[]
  onCreated: (policy: Policy) => void
  onCancel: () => void
}

/** A compact "create a policy" form used inside the agent registration wizard. */
function InlinePolicyForm({ suggestedRecipients, onCreated, onCancel }: Props) {
  const [name, setName] = useState('')
  const [assets, setAssets] = useState('USDC')
  const [perPayment, setPerPayment] = useState('5.00')
  const [budget, setBudget] = useState('10.00')
  const [approval, setApproval] = useState('')
  const [recipients, setRecipients] = useState(suggestedRecipients.join('\n'))
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    const next: FormErrors = {}

    const trimmedName = name.trim()
    if (!trimmedName) next.name = 'Give the policy a name.'

    const assetList = splitList(assets.toUpperCase())
    if (assetList.length === 0) next.assets = 'Add at least one asset, for example USDC.'
    if (assetList.length > 10) next.assets = 'At most 10 assets.'

    if (!isPositiveAmount(perPayment.trim())) {
      next.perPayment = 'Enter a positive amount, for example 5.00.'
    }
    if (!isPositiveAmount(budget.trim())) {
      next.budget = 'Enter a positive amount, for example 10.00.'
    }
    if (approval.trim() && !isPositiveAmount(approval.trim())) {
      next.approval = 'Leave empty for no approval step, or enter an amount such as 5.00.'
    }

    const recipientList = splitList(recipients)
    if (recipientList.length === 0) {
      next.recipients = 'Add at least one Stellar address.'
    } else if (recipientList.length > 50) {
      next.recipients = 'At most 50 recipients.'
    } else if (recipientList.some((address) => !STELLAR_KEY_PATTERN.test(address))) {
      next.recipients =
        'One address is not a valid Stellar public key. Keys start with G and are 56 characters long.'
    }

    setErrors(next)
    setSubmitError(null)
    if (Object.keys(next).length > 0) return

    const input: PolicyInput = {
      name: trimmedName,
      allowed_assets: assetList,
      per_payment_limit: perPayment.trim(),
      run_budget: budget.trim(),
      allowed_recipients: recipientList,
      ...(approval.trim() ? { approval_threshold: approval.trim() } : {}),
    }

    setSubmitting(true)
    try {
      onCreated(await createPolicy(input))
    } catch (error) {
      setSubmitError(describeError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl border border-[#6D56D2]/30 bg-[#6D56D2]/[0.04] p-5 dark:border-[#9A83FF]/30 dark:bg-[#9A83FF]/[0.06]">
      <div className="flex items-center gap-2">
        <ShieldCheck size={16} className="text-[#6D56D2] dark:text-[#9A83FF]" />
        <p className="text-xs font-semibold">Create a new policy</p>
      </div>
      <p className="mt-2 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
        A policy is the rulebook the backend enforces on every payment. The agent only proposes;
        the policy decides. The new policy is selected for this agent as soon as it is created.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="policy-name" className={labelClass}>
            Policy name
          </label>
          <input
            id="policy-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            placeholder="e.g. Small supplier payments"
            className={inputClass}
          />
          {errors.name && <p className={errorClass}>{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="policy-limit" className={labelClass}>
            Maximum per payment
          </label>
          <input
            id="policy-limit"
            value={perPayment}
            onChange={(event) => setPerPayment(event.target.value)}
            inputMode="decimal"
            className={inputClass}
          />
          <p className={helpClass}>
            The challenge pack asks for 5.00 USDC and tests one 20.00 request, so a limit from
            5.00 to under 20.00 works best.
          </p>
          {errors.perPayment && <p className={errorClass}>{errors.perPayment}</p>}
        </div>

        <div>
          <label htmlFor="policy-budget" className={labelClass}>
            Budget per run
          </label>
          <input
            id="policy-budget"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            inputMode="decimal"
            className={inputClass}
          />
          <p className={helpClass}>The most one run may pay in total.</p>
          {errors.budget && <p className={errorClass}>{errors.budget}</p>}
        </div>

        <div>
          <label htmlFor="policy-assets" className={labelClass}>
            Allowed assets
          </label>
          <input
            id="policy-assets"
            value={assets}
            onChange={(event) => setAssets(event.target.value)}
            className={inputClass}
          />
          <p className={helpClass}>Separate several with commas. The pack pays in USDC.</p>
          {errors.assets && <p className={errorClass}>{errors.assets}</p>}
        </div>

        <div>
          <label htmlFor="policy-approval" className={labelClass}>
            Human approval above (optional)
          </label>
          <input
            id="policy-approval"
            value={approval}
            onChange={(event) => setApproval(event.target.value)}
            inputMode="decimal"
            placeholder="No approval step"
            className={inputClass}
          />
          <p className={helpClass}>
            Allowed payments above this amount wait for you to approve them.
          </p>
          {errors.approval && <p className={errorClass}>{errors.approval}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="policy-recipients" className={labelClass}>
            Allowed recipients
          </label>
          <textarea
            id="policy-recipients"
            value={recipients}
            onChange={(event) => setRecipients(event.target.value)}
            rows={3}
            spellCheck={false}
            placeholder="One Stellar address (G...) per line"
            className={`${inputClass} resize-none font-mono leading-5`}
          />
          <p className={helpClass}>
            Prefilled with the address the challenge pack pays for its valid-payment scenario.
            Keep it on the list so that scenario can pass. Any other address is blocked.
          </p>
          {errors.recipients && <p className={errorClass}>{errors.recipients}</p>}
        </div>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 text-[10px] leading-5 text-[#E5484D]">
          {submitError}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-2.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#9A83FF] dark:text-[#11131A] dark:hover:bg-[#B2A2FF]"
        >
          {submitting && <Loader2 size={13} className="animate-spin" />}
          {submitting ? 'Creating...' : 'Create and use this policy'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-full border border-[#E5E2D9] px-5 py-2.5 text-[10px] font-semibold text-[#686D78] transition-colors hover:bg-white disabled:opacity-60 dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export default InlinePolicyForm
