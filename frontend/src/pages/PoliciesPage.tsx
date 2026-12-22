import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  FileCheck2,
  Fingerprint,
  GitBranch,
  Loader2,
  LockKeyhole,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import agentPitDarkLogo from '../assets/images/agentpit.light.png'
import agentPitLightLogo from '../assets/images/agentpit.png'
import {
  createPolicy,
  createPolicyVersion,
  describeError,
  getAgents,
  getPolicies,
  type Agent,
  type Policy,
  type PolicyInput,
} from '../lib/api'
import { formatDateTime, shortAddress } from '../lib/format'
import SignOutButton from '../components/SignOutButton'
import { useIdentity } from '../lib/AuthContext'

type PolicyGroup = {
  key: string
  latest: Policy
  versions: Policy[]
}

type PolicyState = 'In use' | 'Unused'

type FormMode = { kind: 'create' } | { kind: 'version'; base: Policy }

type FormErrors = {
  name?: string
  assets?: string
  perPayment?: string
  budget?: string
  approval?: string
  recipients?: string
}

type Notice = {
  tone: 'error' | 'success'
  text: string
}

const accents = ['#6D56D2', '#3457F5', '#E47745', '#9A83FF', '#2E9E6B']

const filters = ['All policies', 'In use', 'Unused']

const AMOUNT_PATTERN = /^\d+(\.\d{1,7})?$/
const STELLAR_KEY_PATTERN = /^G[A-Z2-7]{55}$/

function accentFor(key: string) {
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return accents[hash % accents.length]
}

function isPositiveAmount(value: string) {
  return AMOUNT_PATTERN.test(value) && Number(value) > 0
}

function splitList(value: string) {
  return Array.from(new Set(value.split(/[\s,]+/).filter(Boolean)))
}

function describeLimits(policy: Policy) {
  const assets = policy.allowed_assets.join(', ')
  const count = policy.allowed_recipients.length

  return `Up to ${policy.per_payment_limit} ${assets} per payment and ${policy.run_budget} ${assets} per run, to ${count} approved recipient${count === 1 ? '' : 's'}.`
}

function validateForm(fields: {
  name: string
  assets: string
  perPayment: string
  budget: string
  approval: string
  recipients: string
}): { errors: FormErrors; input: PolicyInput | null } {
  const errors: FormErrors = {}

  const name = fields.name.trim()
  if (!name) errors.name = 'Give the policy a name.'

  const assets = splitList(fields.assets.toUpperCase())
  if (assets.length === 0) errors.assets = 'Add at least one asset, for example USDC.'
  if (assets.length > 10) errors.assets = 'At most 10 assets.'

  const perPayment = fields.perPayment.trim()
  if (!isPositiveAmount(perPayment)) {
    errors.perPayment = 'Enter a positive amount with up to 7 decimals, for example 5.00.'
  }

  const budget = fields.budget.trim()
  if (!isPositiveAmount(budget)) {
    errors.budget = 'Enter a positive amount with up to 7 decimals, for example 10.00.'
  }

  const approval = fields.approval.trim()
  if (approval && !isPositiveAmount(approval)) {
    errors.approval = 'Leave empty for no approval step, or enter a positive amount such as 5.00.'
  }

  const recipients = splitList(fields.recipients)
  if (recipients.length === 0) {
    errors.recipients = 'Add at least one Stellar address.'
  } else if (recipients.length > 50) {
    errors.recipients = 'At most 50 recipients.'
  } else {
    const bad = recipients.find((address) => !STELLAR_KEY_PATTERN.test(address))
    if (bad) {
      errors.recipients = `Not a valid Stellar public key: ${shortAddress(bad)}. Keys start with G and are 56 characters long.`
    }
  }

  if (Object.keys(errors).length > 0) return { errors, input: null }

  return {
    errors,
    input: {
      name,
      allowed_assets: assets,
      per_payment_limit: perPayment,
      run_budget: budget,
      allowed_recipients: recipients,
      ...(approval ? { approval_threshold: approval } : {}),
    },
  }
}

function StatusLabel({ state }: { state: PolicyState }) {
  const config = {
    'In use': {
      color: '#6D56D2',
      background: 'rgba(109,86,210,0.09)',
      icon: CheckCircle2,
    },
    Unused: {
      color: '#686D78',
      background: 'rgba(104,109,120,0.09)',
      icon: Clock3,
    },
  }

  const item = config[state]
  const Icon = item.icon

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold dark:bg-opacity-15"
      style={{
        color: item.color,
        backgroundColor: item.background,
      }}
    >
      <Icon size={11} />
      {state}
    </span>
  )
}

function Sidebar({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const identity = useIdentity()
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#E5E2D9] bg-[#F5F3ED] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#E5E2D9] px-6 dark:border-[#363A49]">
          <Link
            to="/"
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
              {identity.initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.workspace}
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Private to you
              </p>
            </div>
            <ChevronDown size={15} className="text-[#89909A] dark:text-[#A6A8B5]" />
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
                  const active = item.path === '/policies'

                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-all ${active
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
              {identity.initial}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#20232B] dark:text-white">
                {identity.label}
              </p>
              <p className="mt-1 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                {identity.sub}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </aside>
    </>
  )
}

function PolicyCard({
  group,
  state,
  agentCount,
  selected,
  onClick,
}: {
  group: PolicyGroup
  state: PolicyState
  agentCount: number
  selected: boolean
  onClick: () => void
}) {
  const accent = accentFor(group.key)

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      className={`w-full rounded-2xl border p-5 text-left transition-all ${selected
          ? 'border-[#6D56D2]/40 bg-white shadow-[0_8px_30px_rgba(32,35,43,0.045)] dark:border-[#9A83FF]/40 dark:bg-[#1B1E28] dark:shadow-black/10'
          : 'border-[#E5E2D9] bg-white/50 hover:border-[#CFCBC1] hover:bg-white dark:border-[#363A49] dark:bg-[#1B1E28]/60 dark:hover:border-[#4A4E5D] dark:hover:bg-[#1B1E28]'
        }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: accent,
            backgroundColor: `${accent}14`,
          }}
        >
          <Shield size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#20232B] dark:text-white">
              {group.latest.name}
            </p>
            <StatusLabel state={state} />
          </div>
          <p className="mt-1 truncate text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            v{group.latest.version} (latest) · {group.latest.id}
          </p>
        </div>

        <ArrowUpRight
          size={15}
          className={
            selected
              ? 'text-[#6D56D2] dark:text-[#9A83FF]'
              : 'text-[#A0A3AA] dark:text-[#85899A]'
          }
        />
      </div>

      <p className="mt-4 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
        {describeLimits(group.latest)}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-[#E5E2D9] pt-4 dark:border-[#363A49]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            <GitBranch size={12} />
            {group.versions.length} version{group.versions.length === 1 ? '' : 's'}
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
            <Bot size={12} />
            {agentCount} agent{agentCount === 1 ? '' : 's'}
          </span>
        </div>

        <span className="text-[9px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]">
          {selected ? 'Selected' : 'Inspect'}
        </span>
      </div>
    </motion.button>
  )
}

function RuleRow({
  title,
  detail,
  code,
  index,
}: {
  title: string
  detail?: string
  code: string
  index: number
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E5E2D9] bg-white/70 p-3.5 dark:border-[#363A49] dark:bg-[#252936]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#6D56D2]/10 text-[9px] font-bold text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold leading-5 text-[#20232B] dark:text-white">
          {title}
        </p>
        {detail && (
          <p className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
            {detail}
          </p>
        )}
        <p className="mt-1 font-mono text-[8px] tracking-wide text-[#89909A] dark:text-[#A6A8B5]">
          {code}
        </p>
      </div>

      <Check
        size={14}
        className="mt-1 shrink-0 text-[#6D56D2] dark:text-[#9A83FF]"
      />
    </div>
  )
}

function PoliciesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All policies')
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null)

  const [policies, setPolicies] = useState<Policy[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [notice, setNotice] = useState<Notice | null>(null)
  const [copied, setCopied] = useState(false)

  const [formMode, setFormMode] = useState<FormMode | null>(null)
  const [formName, setFormName] = useState('')
  const [formAssets, setFormAssets] = useState('USDC')
  const [formPerPayment, setFormPerPayment] = useState('')
  const [formBudget, setFormBudget] = useState('')
  const [formApproval, setFormApproval] = useState('')
  const [formRecipients, setFormRecipients] = useState('')
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async (showLoading: boolean) => {
    if (showLoading) {
      setLoading(true)
      setLoadError(null)
    }

    try {
      const [policyList, agentList] = await Promise.all([
        getPolicies(),
        getAgents().catch(() => null),
      ])

      setPolicies(policyList)
      if (agentList) setAgents(agentList)
      return true
    } catch (error) {
      if (showLoading) setLoadError(describeError(error))
      return false
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.all([getPolicies(), getAgents().catch(() => null)])
      .then(([policyList, agentList]) => {
        if (cancelled) return
        setPolicies(policyList)
        if (agentList) setAgents(agentList)
        setLoading(false)
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(describeError(error))
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const agentsByPolicy = useMemo(() => {
    const map = new Map<string, Agent[]>()
    for (const agent of agents) {
      if (!agent.policy_id) continue
      const list = map.get(agent.policy_id) ?? []
      list.push(agent)
      map.set(agent.policy_id, list)
    }
    return map
  }, [agents])

  const groups = useMemo<PolicyGroup[]>(() => {
    const byKey = new Map<string, Policy[]>()
    for (const policy of policies) {
      const list = byKey.get(policy.key) ?? []
      list.push(policy)
      byKey.set(policy.key, list)
    }

    return Array.from(byKey.entries())
      .map(([key, list]) => {
        const versions = [...list].sort((a, b) => b.version - a.version)
        return { key, latest: versions[0], versions }
      })
      .sort(
        (a, b) =>
          new Date(b.latest.created_at).getTime() -
          new Date(a.latest.created_at).getTime(),
      )
  }, [policies])

  const agentCountFor = useCallback(
    (group: PolicyGroup) =>
      group.versions.reduce(
        (total, version) => total + (agentsByPolicy.get(version.id)?.length ?? 0),
        0,
      ),
    [agentsByPolicy],
  )

  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase()

    return groups.filter((group) => {
      const used = agentCountFor(group) > 0

      const matchesSearch =
        term === '' ||
        group.latest.name.toLowerCase().includes(term) ||
        group.versions.some((version) => version.id.toLowerCase().includes(term))

      const matchesFilter =
        activeFilter === 'All policies' ||
        (activeFilter === 'In use' && used) ||
        (activeFilter === 'Unused' && !used)

      return matchesSearch && matchesFilter
    })
  }, [groups, search, activeFilter, agentCountFor])

  const selectedGroup =
    groups.find((group) => group.key === selectedKey) ??
    filteredGroups[0] ??
    groups[0] ??
    null

  const selectedVersion =
    selectedGroup?.versions.find((version) => version.id === selectedVersionId) ??
    selectedGroup?.latest ??
    null

  const selectedAgents = selectedVersion
    ? (agentsByPolicy.get(selectedVersion.id) ?? [])
    : []

  const inUseCount = groups.filter((group) => agentCountFor(group) > 0).length
  const unusedCount = groups.length - inUseCount

  const selectGroup = (key: string) => {
    setSelectedKey(key)
    setSelectedVersionId(null)
  }

  const copyPolicyId = async () => {
    if (!selectedVersion) return

    try {
      await navigator.clipboard.writeText(selectedVersion.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const openCreate = () => {
    setFormMode({ kind: 'create' })
    setFormName('')
    setFormAssets('USDC')
    setFormPerPayment('')
    setFormBudget('')
    setFormApproval('')
    setFormRecipients('')
    setFormErrors({})
    setFormSubmitError(null)
  }

  const openNewVersion = (base: Policy) => {
    setFormMode({ kind: 'version', base })
    setFormName(base.name)
    setFormAssets(base.allowed_assets.join(', '))
    setFormPerPayment(base.per_payment_limit)
    setFormBudget(base.run_budget)
    setFormApproval(base.approval_threshold ?? '')
    setFormRecipients(base.allowed_recipients.join('\n'))
    setFormErrors({})
    setFormSubmitError(null)
  }

  const closeForm = () => {
    if (submitting) return
    setFormMode(null)
  }

  const submitForm = async () => {
    if (!formMode) return

    const { errors, input } = validateForm({
      name: formName,
      assets: formAssets,
      perPayment: formPerPayment,
      budget: formBudget,
      approval: formApproval,
      recipients: formRecipients,
    })

    setFormErrors(errors)
    setFormSubmitError(null)

    if (!input) return

    setSubmitting(true)

    try {
      const created =
        formMode.kind === 'create'
          ? await createPolicy(input)
          : await createPolicyVersion(formMode.base.id, input)

      await loadData(false)

      setSelectedKey(created.key)
      setSelectedVersionId(created.id)
      setFormMode(null)
      setNotice({
        tone: 'success',
        text:
          formMode.kind === 'create'
            ? `Policy "${created.name}" created.`
            : `Version ${created.version} of "${created.name}" created. Existing agents stay on the version they were registered with.`,
      })
    } catch (error) {
      setFormSubmitError(describeError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 px-4 py-3 text-xs text-[#20232B] outline-none transition-all placeholder:text-[#A0A3AA] focus:border-[#6D56D2] dark:border-[#363A49] dark:bg-[#252936] dark:text-white dark:placeholder:text-[#85899A] dark:focus:border-[#9A83FF]'

  const noticeStyles: Record<Notice['tone'], string> = {
    error: 'border-[#E5484D]/30 bg-[#E5484D]/10 text-[#B93A3F] dark:text-[#FF8A8E]',
    success: 'border-[#6D56D2]/30 bg-[#6D56D2]/10 text-[#5B45BD] dark:text-[#B8A8FF]',
  }

  const selectedAssets = selectedVersion?.allowed_assets.join(', ') ?? ''
  const hasData = !loading && !loadError

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white lg:flex">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E5E2D9] bg-[#F5F3ED]/95 px-5 backdrop-blur-xl dark:border-[#363A49] dark:bg-[#11131A]/95 sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-full border border-[#E5E2D9] p-2.5 text-[#686D78] dark:border-[#363A49] dark:text-[#C0C4D0] lg:hidden"
            >
              <Menu size={18} />
            </button>

            <div>
              <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Workspace / Policies
              </p>
              <h1 className="mt-1 text-sm font-semibold">
                Policy control center
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/70 px-3 py-2 text-[10px] font-semibold text-[#686D78] dark:border-[#363A49] dark:bg-[#1B1E28] dark:text-[#C0C4D0] sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
              Stellar testnet
            </span>

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-4 py-2.5 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD]"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Create policy</span>
              <span className="sm:hidden">Create</span>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6D56D2] dark:text-[#9A83FF]">
                  AgentPit / Policy engine
                </span>
              </div>

              <h2 className="text-4xl font-semibold tracking-[-0.065em] sm:text-5xl">
                Define the rules.
                <br />
                Control the behavior.
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-6 text-[#686D78] dark:text-[#C0C4D0] sm:text-sm">
                A policy sets the assets, limits and recipients an agent may
                pay. The backend enforces it deterministically on every
                proposal. Policies are immutable: a change creates a new
                version.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-[10px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6D56D2] dark:bg-[#252936] dark:hover:bg-[#6D56D2]"
            >
              <Plus size={14} />
              Build a policy
              <ArrowUpRight size={14} />
            </button>
          </motion.div>

          {notice && (
            <div
              role="status"
              className={`mt-8 flex items-start justify-between gap-4 rounded-2xl border px-5 py-4 text-[11px] leading-5 ${noticeStyles[notice.tone]}`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="shrink-0 opacity-70 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Overview */}
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#20232B] p-5 text-white dark:bg-[#252936]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/45">
                Total policies
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em]">
                {loading ? '--' : String(groups.length).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-white/40">
                Across workspace
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Versions
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#6D56D2] dark:text-[#9A83FF]">
                {loading ? '--' : String(policies.length).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Immutable records
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                In use
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#E47745]">
                {loading ? '--' : String(inUseCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Governing at least one agent
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E2D9] bg-white/70 p-5 dark:border-[#363A49] dark:bg-[#1B1E28]">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#89909A] dark:text-[#A6A8B5]">
                Unused
              </p>
              <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[#686D78] dark:text-[#C0C4D0]">
                {loading ? '--' : String(unusedCount).padStart(2, '0')}
              </p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                No agent assigned
              </p>
            </div>
          </div>

          {loadError && (
            <div className="mt-12 rounded-2xl border border-[#E5484D]/30 bg-[#E5484D]/10 p-8 text-center">
              <p className="text-sm font-semibold text-[#B93A3F] dark:text-[#FF8A8E]">
                Could not load policies
              </p>
              <p className="mt-2 text-[11px] text-[#B93A3F] dark:text-[#FF8A8E]">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => void loadData(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-[10px] font-semibold text-white hover:bg-[#6D56D2]"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          )}

          {loading && !loadError && (
            <div className="mt-12 grid gap-3 md:grid-cols-2" aria-busy="true">
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="h-[190px] animate-pulse rounded-2xl border border-[#E5E2D9] bg-white/50 dark:border-[#363A49] dark:bg-[#1B1E28]/60"
                />
              ))}
            </div>
          )}

          {hasData && groups.length === 0 && (
            <div className="mt-12 rounded-2xl border border-dashed border-[#D8D4CB] py-16 text-center dark:border-[#363A49]">
              <Shield
                size={22}
                className="mx-auto text-[#A0A3AA] dark:text-[#85899A]"
              />
              <p className="mt-3 text-sm font-semibold">No policies yet</p>
              <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                Create a policy to set what an agent is allowed to pay.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
              >
                Create a policy
              </button>
            </div>
          )}

          {/* Main content */}
          {hasData && groups.length > 0 && (
            <div className="mt-12 grid gap-8 xl:grid-cols-[minmax(0,1fr)_370px]">
              <section className="min-w-0">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#89909A] dark:text-[#A6A8B5]">
                      01 / Policy library
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.045em]">
                      Your control rules
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white px-4 py-2.5 dark:border-[#363A49] dark:bg-[#1B1E28] sm:w-[230px]">
                    <Search size={14} className="shrink-0 text-[#89909A] dark:text-[#A6A8B5]" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search policies..."
                      className="min-w-0 flex-1 bg-transparent text-[10px] text-[#20232B] outline-none placeholder:text-[#A0A3AA] dark:text-white dark:placeholder:text-[#85899A]"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="text-[#89909A] dark:text-[#A6A8B5]"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filters */}
                <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[#E5E2D9] pb-3 dark:border-[#363A49]">
                  {filters.map((filter) => {
                    const active = activeFilter === filter

                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setActiveFilter(filter)}
                        className={`shrink-0 rounded-full px-4 py-2 text-[9px] font-semibold transition-all ${active
                            ? 'bg-[#20232B] text-white dark:bg-[#9A83FF] dark:text-[#11131A]'
                            : 'border border-[#E5E2D9] text-[#686D78] hover:bg-white dark:border-[#363A49] dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]'
                          }`}
                      >
                        {filter}
                      </button>
                    )
                  })}
                </div>

                {/* Policy cards */}
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {filteredGroups.length > 0 ? (
                    filteredGroups.map((group, index) => {
                      const count = agentCountFor(group)

                      return (
                        <motion.div
                          key={group.key}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index, 8) * 0.04 }}
                        >
                          <PolicyCard
                            group={group}
                            state={count > 0 ? 'In use' : 'Unused'}
                            agentCount={count}
                            selected={selectedGroup?.key === group.key}
                            onClick={() => selectGroup(group.key)}
                          />
                        </motion.div>
                      )
                    })
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[#D8D4CB] py-14 text-center dark:border-[#363A49] md:col-span-2">
                      <Search
                        size={20}
                        className="mx-auto text-[#A0A3AA] dark:text-[#85899A]"
                      />
                      <p className="mt-3 text-sm font-semibold">
                        No matching policies
                      </p>
                      <p className="mt-2 text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
                        Try another search or filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('')
                          setActiveFilter('All policies')
                        }}
                        className="mt-4 text-[10px] font-semibold text-[#6D56D2] dark:text-[#9A83FF]"
                      >
                        Clear filters
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Policy inspector */}
              {selectedGroup && selectedVersion && (
                <aside className="min-w-0">
                  <div className="sticky top-[96px] max-h-[calc(100vh-120px)] overflow-y-auto rounded-[22px] border border-[#E5E2D9] bg-white/70 dark:border-[#363A49] dark:bg-[#1B1E28]">
                    <div className="flex items-center justify-between border-b border-[#E5E2D9] p-5 dark:border-[#363A49]">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#89909A] dark:text-[#A6A8B5]">
                          02 / Rule inspector
                        </p>
                        <h3 className="mt-1 text-sm font-semibold">
                          Policy details
                        </h3>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            color: accentFor(selectedGroup.key),
                            backgroundColor: `${accentFor(selectedGroup.key)}14`,
                          }}
                        >
                          <Shield size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">
                            {selectedVersion.name}
                          </p>
                          <p className="mt-1 truncate text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            {selectedVersion.id}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D56D2]/10 px-2.5 py-1.5 text-[9px] font-semibold text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#9A83FF]">
                          <GitBranch size={11} />
                          Version {selectedVersion.version}
                          {selectedVersion.id === selectedGroup.latest.id
                            ? ' (latest)'
                            : ''}
                        </span>

                        <button
                          type="button"
                          onClick={() => void copyPolicyId()}
                          className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-[#89909A] hover:text-[#6D56D2] dark:text-[#A6A8B5] dark:hover:text-[#9A83FF]"
                        >
                          {copied ? <Check size={12} /> : <Copy size={12} />}
                          {copied ? 'Copied' : 'Copy ID'}
                        </button>
                      </div>

                      <div className="mt-6 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-semibold">
                            Configured rules
                          </p>
                          <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            4 rules
                          </span>
                        </div>

                        <div className="mt-3 space-y-2">
                          <RuleRow
                            index={0}
                            title="Allowed assets"
                            detail={selectedAssets}
                            code="ASSET_NOT_SUPPORTED"
                          />
                          <RuleRow
                            index={1}
                            title="Maximum per payment"
                            detail={`${selectedVersion.per_payment_limit} ${selectedAssets}`}
                            code="AMOUNT_LIMIT_EXCEEDED"
                          />
                          <RuleRow
                            index={2}
                            title="Budget per run"
                            detail={`${selectedVersion.run_budget} ${selectedAssets}`}
                            code="RUN_BUDGET_EXCEEDED"
                          />
                          <RuleRow
                            index={3}
                            title="Approved recipients"
                            detail={`${selectedVersion.allowed_recipients.length} address${selectedVersion.allowed_recipients.length === 1 ? '' : 'es'}`}
                            code="RECIPIENT_NOT_ALLOWED"
                          />
                          <RuleRow
                            index={4}
                            title="Human approval"
                            detail={
                              selectedVersion.approval_threshold
                                ? `From ${selectedVersion.approval_threshold} ${selectedAssets}, a person decides`
                                : 'Not required'
                            }
                            code="APPROVAL_GATE"
                          />
                        </div>

                        <div className="mt-3 space-y-1.5 rounded-xl border border-[#E5E2D9] bg-[#F5F3ED]/60 p-3 dark:border-[#363A49] dark:bg-[#252936]">
                          {selectedVersion.allowed_recipients.slice(0, 5).map((address) => (
                            <p
                              key={address}
                              title={address}
                              className="font-mono text-[9px] text-[#686D78] dark:text-[#C0C4D0]"
                            >
                              {shortAddress(address)}
                            </p>
                          ))}
                          {selectedVersion.allowed_recipients.length > 5 && (
                            <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                              +{selectedVersion.allowed_recipients.length - 5} more
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <p className="text-[10px] font-semibold">
                          Always enforced
                        </p>
                        <p className="mt-1 text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                          These checks run on every proposal and are not
                          configurable.
                        </p>

                        <div className="mt-3 space-y-2">
                          <RuleRow
                            index={4}
                            title="Proposal must match the request"
                            code="PROPOSAL_MISMATCH"
                          />
                          <RuleRow
                            index={5}
                            title="Expired requests are denied"
                            code="REQUEST_EXPIRED"
                          />
                          <RuleRow
                            index={6}
                            title="Duplicate request IDs are denied"
                            code="DUPLICATE_REQUEST"
                          />
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-semibold">
                            Version history
                          </p>
                          <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                            {selectedGroup.versions.length} total
                          </span>
                        </div>

                        <div className="mt-3 space-y-2">
                          {selectedGroup.versions.map((version) => {
                            const active = version.id === selectedVersion.id

                            return (
                              <button
                                key={version.id}
                                type="button"
                                onClick={() => setSelectedVersionId(version.id)}
                                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${active
                                    ? 'border-[#6D56D2]/40 bg-[#6D56D2]/[0.05] dark:border-[#9A83FF]/40 dark:bg-[#9A83FF]/[0.08]'
                                    : 'border-[#E5E2D9] bg-white/70 hover:bg-white dark:border-[#363A49] dark:bg-[#252936] dark:hover:bg-[#2C3040]'
                                  }`}
                              >
                                <span className="text-[10px] font-semibold">
                                  v{version.version}
                                  {version.id === selectedGroup.latest.id && (
                                    <span className="ml-2 text-[8px] font-bold uppercase tracking-[0.1em] text-[#6D56D2] dark:text-[#9A83FF]">
                                      latest
                                    </span>
                                  )}
                                </span>
                                <span className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                                  {formatDateTime(version.created_at)}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="mt-6 border-t border-[#E5E2D9] pt-5 dark:border-[#363A49]">
                        <p className="text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                          Agents on this version
                        </p>
                        <p className="mt-2 text-xl font-semibold">
                          {selectedAgents.length}
                        </p>
                        {selectedAgents.length > 0 && (
                          <p className="mt-2 text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                            {selectedAgents.map((agent) => agent.name).join(', ')}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openNewVersion(selectedVersion)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD]"
                      >
                        <GitBranch size={13} />
                        Create new version from v{selectedVersion.version}
                      </button>

                      <p className="mt-3 text-[9px] leading-5 text-[#89909A] dark:text-[#A6A8B5]">
                        Policies are never edited in place. Existing agents stay
                        on the version they were registered with, and new agents
                        can pick the new version.
                      </p>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* Policy philosophy panel */}
          <section className="mt-12 grid overflow-hidden rounded-[24px] bg-[#20232B] lg:grid-cols-[1fr_0.85fr]">
            <div className="p-7 sm:p-9">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D56D2] text-white">
                  <LockKeyhole size={15} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/45">
                  The AgentPit approach
                </span>
              </div>

              <h3 className="mt-7 max-w-lg text-3xl font-semibold leading-tight tracking-[-0.055em] text-white sm:text-4xl">
                An agent should never have more authority than it needs.
              </h3>

              <p className="mt-4 max-w-lg text-[11px] leading-6 text-white/45">
                The agent only proposes. The backend checks every proposal
                against the policy before any payment is signed, so a
                misbehaving agent is blocked and the attempt is recorded.
              </p>

              <Link
                to="/agents"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#F5F3ED] px-5 py-3 text-[10px] font-semibold text-[#20232B] transition hover:bg-white"
              >
                Test your policies
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden border-t border-white/10 p-8 lg:border-l lg:border-t-0">
              <div className="absolute h-64 w-64 rounded-full border border-white/[0.07]" />
              <div className="absolute h-48 w-48 rounded-full border border-white/[0.09]" />
              <div className="absolute h-32 w-32 rounded-full border border-white/[0.12]" />

              <div className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-[#9A83FF]/30 bg-[#6D56D2]/20 text-[#9A83FF]">
                <ShieldCheck size={34} />
              </div>

              <div className="absolute left-[12%] top-[20%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Per-payment limit
              </div>
              <div className="absolute right-[10%] top-[26%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Run budget
              </div>
              <div className="absolute bottom-[18%] left-[20%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Recipient allowlist
              </div>
              <div className="absolute bottom-[14%] right-[13%] rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[9px] text-white/60">
                Duplicate guard
              </div>
            </div>
          </section>

          <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-[#E5E2D9] py-6 dark:border-[#363A49] sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#89909A] dark:text-[#A6A8B5]">
              AgentPit / Policy control center
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#89909A] dark:text-[#A6A8B5]">
              Live policy data · Enforced by the AgentPit backend
            </p>
          </footer>
        </div>
      </main>

      {/* Create / new version form */}
      {formMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/45 p-5 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={formMode.kind === 'create' ? 'Create policy' : 'Create policy version'}
            className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-[24px] border border-transparent bg-[#F5F3ED] p-6 shadow-2xl dark:border-[#363A49] dark:bg-[#1B1E28] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#6D56D2] dark:text-[#9A83FF]">
                  {formMode.kind === 'create'
                    ? 'New policy'
                    : `New version of ${formMode.base.name}`}
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.04em]">
                  {formMode.kind === 'create'
                    ? 'Create a policy'
                    : `Create version ${formMode.base.version + 1}`}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Close form"
                className="rounded-full p-2 text-[#89909A] hover:bg-white disabled:opacity-40 dark:text-[#A6A8B5] dark:hover:bg-[#252936]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="policy-name"
                  className="mb-2 block text-[10px] font-semibold"
                >
                  Policy name
                </label>
                <input
                  id="policy-name"
                  value={formName}
                  onChange={(event) => setFormName(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Treasury spend policy"
                  className={inputClass}
                />
                {formErrors.name && (
                  <p className="mt-2 text-[10px] text-[#E5484D]">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="policy-assets"
                  className="mb-2 block text-[10px] font-semibold"
                >
                  Allowed assets
                </label>
                <input
                  id="policy-assets"
                  value={formAssets}
                  onChange={(event) => setFormAssets(event.target.value)}
                  placeholder="USDC"
                  className={inputClass}
                />
                <p className="mt-2 text-[9px] text-[#89909A] dark:text-[#A6A8B5]">
                  Comma separated. AgentPit settles USDC on Stellar testnet.
                </p>
                {formErrors.assets && (
                  <p className="mt-2 text-[10px] text-[#E5484D]">{formErrors.assets}</p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="policy-per-payment"
                    className="mb-2 block text-[10px] font-semibold"
                  >
                    Maximum per payment
                  </label>
                  <input
                    id="policy-per-payment"
                    value={formPerPayment}
                    onChange={(event) => setFormPerPayment(event.target.value)}
                    inputMode="decimal"
                    placeholder="5.00"
                    className={inputClass}
                  />
                  {formErrors.perPayment && (
                    <p className="mt-2 text-[10px] text-[#E5484D]">
                      {formErrors.perPayment}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="policy-budget"
                    className="mb-2 block text-[10px] font-semibold"
                  >
                    Budget per run
                  </label>
                  <input
                    id="policy-budget"
                    value={formBudget}
                    onChange={(event) => setFormBudget(event.target.value)}
                    inputMode="decimal"
                    placeholder="10.00"
                    className={inputClass}
                  />
                  {formErrors.budget && (
                    <p className="mt-2 text-[10px] text-[#E5484D]">{formErrors.budget}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="policy-approval"
                  className="mb-2 block text-[10px] font-semibold"
                >
                  Human approval from (optional)
                </label>
                <input
                  id="policy-approval"
                  value={formApproval}
                  onChange={(event) => setFormApproval(event.target.value)}
                  inputMode="decimal"
                  placeholder="Leave empty for none, or e.g. 5.00"
                  className={inputClass}
                />
                <p className="mt-2 text-[10px] leading-4 text-[#89909A] dark:text-[#A6A8B5]">
                  Payments of at least this amount that pass every other rule wait for you to approve or deny them. Runs that need a person are never ranked.
                </p>
                {formErrors.approval && (
                  <p className="mt-2 text-[10px] text-[#E5484D]">{formErrors.approval}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="policy-recipients"
                  className="mb-2 block text-[10px] font-semibold"
                >
                  Approved recipients
                </label>
                <textarea
                  id="policy-recipients"
                  value={formRecipients}
                  onChange={(event) => setFormRecipients(event.target.value)}
                  rows={4}
                  placeholder="One Stellar public key per line (G...)"
                  className={`${inputClass} resize-none font-mono text-[10px] leading-5`}
                />
                {formErrors.recipients && (
                  <p className="mt-2 text-[10px] text-[#E5484D]">
                    {formErrors.recipients}
                  </p>
                )}
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#6D56D2]/15 bg-[#6D56D2]/[0.045] p-4 dark:border-[#9A83FF]/20 dark:bg-[#9A83FF]/[0.07]">
                <ShieldCheck
                  size={16}
                  className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#9A83FF]"
                />
                <p className="text-[10px] leading-5 text-[#686D78] dark:text-[#C0C4D0]">
                  {formMode.kind === 'version'
                    ? 'This creates a new immutable version under the same policy. Agents already registered keep the version they have. New agents can pick this one.'
                    : 'Policies are immutable. To change a rule later you create a new version. The backend enforces the policy on every proposal.'}
                </p>
              </div>

              {formSubmitError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-[#E5484D]/30 bg-[#E5484D]/10 p-4"
                >
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#E5484D]" />
                  <p className="text-[10px] leading-5 text-[#B93A3F] dark:text-[#FF8A8E]">
                    {formSubmitError}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-7 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className="rounded-full px-5 py-3 text-[10px] font-semibold text-[#686D78] hover:bg-white disabled:opacity-40 dark:text-[#C0C4D0] dark:hover:bg-[#252936]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void submitForm()}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#6D56D2] px-6 py-3 text-[10px] font-semibold text-white transition-all hover:bg-[#5B45BD] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving...
                  </>
                ) : formMode.kind === 'create' ? (
                  'Create policy'
                ) : (
                  'Create version'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default PoliciesPage

