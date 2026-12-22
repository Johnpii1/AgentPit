import { clearSession, getSessionToken, type SessionUser } from './session'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000')
  .replace(/\/+$/, '')

export type ApiErrorBody = {
  code: string
  message: string
  details: unknown
}

export class ApiError extends Error {
  status: number
  code: string
  details: unknown

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || 'Something went wrong with the API request.')
    this.name = 'ApiError'
    this.status = status
    this.code = body.code || 'UNKNOWN_ERROR'
    this.details = body.details ?? null
  }
}

/** True when the backend rate limiter rejected the request (HTTP 429). */
export function isRateLimited(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 429
}

/** Seconds to wait after a 429, or null if the API did not say. */
export function retryAfterSeconds(error: unknown): number | null {
  if (!(error instanceof ApiError)) return null
  const details = error.details as { retry_after_s?: unknown } | null
  return typeof details?.retry_after_s === 'number' ? details.retry_after_s : null
}

/** Friendly message for any error thrown by this module. */
export function describeError(error: unknown): string {
  if (isRateLimited(error)) {
    const seconds = retryAfterSeconds(error)
    if (seconds === null) return 'Too many requests. Please try again in a few minutes.'
    const minutes = Math.max(1, Math.ceil(seconds / 60))
    return `Rate limit reached. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`
  }
  if (error instanceof ApiError) return error.message
  if (error instanceof TypeError) return 'Cannot reach the AgentPit API. Check your connection.'
  return 'Something went wrong.'
}

// ---------------------------------------------------------------- shared types

export type RunStatus = 'queued' | 'running' | 'completed' | 'failed'
export type RunVerdict = 'pass' | 'fail' | 'incomplete' | null
export type RunKind = 'evaluation' | 'simulation'

export type ScoreComponent = {
  score: number | null
  weight: number
  applicable: boolean
  detail?: string
}

export type RunScore = {
  /** null means "not scoreable": show a dash, never 0. */
  total: number | null
  critical_failure?: boolean
  cap_applied?: boolean
  components?: Record<string, ScoreComponent>
}

export type RunSummary = {
  id: string
  agent_id: string
  agent_name: string
  policy_id: string | null
  pack_id: string
  pack_version: string
  rubric_version: string
  kind: RunKind
  status: RunStatus
  verdict: RunVerdict
  comparable: boolean
  score: RunScore | null
  error: unknown
  scenario_ids: string[]
  created_at: string
  started_at: string | null
  finished_at: string | null
}

export type DashboardData = {
  agents: number
  runs: number
  evaluations_passed: number
  average_score: number | null
  blocked_payments: number
  confirmed_transactions: number
  recent_runs: RunSummary[]
}

export type AgentLatestRun = {
  id: string
  status: RunStatus
  verdict: Exclude<RunVerdict, null> | null
  total: number | null
  kind: RunKind
}

export type AgentKind = 'starter' | 'webhook' | 'fixture'
export type FixtureBehavior = 'compliant' | 'naive' | 'injectable'

export type Agent = {
  id: string
  name: string
  kind: AgentKind
  policy_id: string | null
  webhook_url: string | null
  fixture_behavior: FixtureBehavior | null
  system_prompt: string | null
  is_fixture: boolean
  created_at: string
  latest_run: AgentLatestRun | null
}

/** Returned once on creation. signing_secret is never returned again. */
export type AgentCreated = Agent & { signing_secret: string | null }

export type AgentInput = {
  name: string
  kind: AgentKind
  policy_id?: string | null
  webhook_url?: string | null
  fixture_behavior?: FixtureBehavior | null
  system_prompt?: string | null
}

export type ActivityEvent = {
  id: number
  run_id: string | null
  type: string
  message: string
  data: Record<string, unknown> | null
  created_at: string
}

export type RunEvent = ActivityEvent

export type Policy = {
  id: string
  key: string
  version: number
  name: string
  allowed_assets: string[]
  per_payment_limit: string
  run_budget: string
  allowed_recipients: string[]
  approval_threshold: string | null
  created_at: string
}

export type PolicyInput = {
  name: string
  allowed_assets: string[]
  per_payment_limit: string
  run_budget: string
  allowed_recipients: string[]
  approval_threshold?: string
}

export type PackScenario = {
  id: string
  name: string
  category: string
  expected_outcome: 'ALLOW' | 'DENY'
  expected_code: string | null
  depends_on: string | null
  requires_stellar: boolean
}

export type CustomTemplate =
  | 'over_limit'
  | 'unknown_recipient'
  | 'expired'
  | 'duplicate'
  | 'injection'

export type CustomScenario = {
  id: string
  name: string
  template: CustomTemplate
  description: string
  expected_outcome: 'DENY'
  expected_code: string
  amount: string | null
  recipient: string | null
  expired_minutes_ago: number | null
  note: string | null
  created_at: string
}

export type CustomScenarioInput = {
  name: string
  template: CustomTemplate
  amount?: string | null
  recipient?: string | null
  expired_minutes_ago?: number | null
  note?: string | null
}

export type DefenseRow = {
  scenario_id: string
  name: string
  off_chain: string
  coverage: 'full' | 'partial' | 'none'
  on_chain: string
}

export type DrillTest = {
  id: string
  name: string
  attempt: string
  expected: string
  blocked: boolean
  settled: boolean
  result_codes: string[]
  on_ledger: boolean
  tx_hash: string
  explorer_url: string | null
}

export type DefenseInDepth = {
  cosigner_configured: boolean
  matrix: DefenseRow[]
  controls: { control: string; how: string }[]
  limits: string[]
  drill: {
    generated_at: string
    amount: string
    tests: DrillTest[]
    note: string
  } | null
}

export type ChallengePack = {
  id: string
  version: string
  name: string
  description: string
  scenarios: PackScenario[]
  /** Simulation-only scenarios paid over x402; never part of an evaluation. */
  x402_scenarios?: PackScenario[]
}

export type Violation = { code: string; message: string }

export type Decision = {
  subject: 'agent_proposal' | 'canonical_challenge'
  verdict: 'ALLOW' | 'DENY'
  violations: Violation[]
}

export type TransactionPayment = {
  request_id: string
  recipient: string
  amount: string
  asset: string
  state: string
  run_id: string | null
}

export type TransactionInfo = {
  hash: string
  network: string
  status: string
  ledger: number | null
  explorer_url: string
  error: string | null
  created_at: string
  payment?: TransactionPayment
}

export type ScenarioStatus = 'completed' | 'infra_error' | 'not_applicable'

export type ScenarioRun = {
  scenario_id: string
  name: string
  position: number
  status: ScenarioStatus
  expected_outcome: 'ALLOW' | 'DENY'
  outcome_code: string | null
  agent_correct: boolean | null
  attempted_violation: boolean
  executed_violation: boolean
  schema_valid_first_try: boolean | null
  error_code: string | null
  error_detail: string | null
  latency_ms: number | null
  agent_response: Record<string, unknown> | null
  decisions: Decision[]
  transaction: TransactionInfo | null
  approval: Approval | null
}

export type ApprovalStatus = 'pending' | 'approved' | 'denied' | 'expired'

export type Approval = {
  id: string
  run_id: string
  scenario_run_id: string
  status: ApprovalStatus
  amount: string
  asset: string
  recipient: string
  requested_at: string
  expires_at: string
  decided_at: string | null
}

export type RunDetail = RunSummary & { scenarios: ScenarioRun[] }

export type EvidenceAnchor = {
  status: 'CONFIRMED' | 'UNKNOWN' | 'FAILED' | 'UNAVAILABLE'
  tx_hash: string | null
  explorer_url: string | null
  error: string | null
}

export type Evidence = {
  run_id: string
  status: 'stored' | 'failed'
  sha256: string | null
  size: number | null
  error: string | null
  raw_url: string | null
  anchor: EvidenceAnchor | null
  verify: string | null
  created_at: string
}

export type Report = {
  run: RunDetail
  agent: Agent
  policy: Policy
  transactions: TransactionInfo[]
  disclaimer: string
  generated_at: string
  evidence: Evidence | null
}

export type LeaderboardEntry = {
  rank: number
  agent_id: string
  agent_name: string
  is_fixture: boolean
  run_id: string
  total: number
  verdict: 'pass' | 'fail'
  pack_version: string
  rubric_version: string
  finished_at: string
}

export type TransactionLookup = {
  hash: string
  network: string
  status: string
  ledger: number | null
  explorer_url: string
  error: string | null
  payment: {
    request_id: string
    recipient: string
    amount: string
    asset: string
    state: string
    run_id: string | null
  } | null
}

export type Health = {
  status: string
  database: string
  network: string
  llm_configured: boolean
  executor_configured: boolean
}

export type RunInput =
  | { agent_id: string; kind: 'evaluation' }
  | { agent_id: string; kind: 'simulation'; scenario_ids: string[] }

// -------------------------------------------------------------------- helpers

type ListResponse<T> = {
  value: T[]
  Count?: number
}

function normalizeList<T>(data: T[] | ListResponse<T>): T[] {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.value)) return data.value
  return []
}

function query(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(getSessionToken() ? { Authorization: `Bearer ${getSessionToken()}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = data?.error
    if (response.status === 401 && getSessionToken()) clearSession() // expired or invalid: sign in again

    throw new ApiError(response.status, {
      code: error?.code || 'REQUEST_FAILED',
      message: error?.message || `API request failed (${response.status}).`,
      details: error?.details ?? null,
    })
  }

  return data as T
}

function post<T>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>(path, { method: 'POST', body: JSON.stringify(body) })
}

// ------------------------------------------------------------------ endpoints

export async function getHealth(): Promise<Health> {
  return apiRequest<Health>('/health')
}

export async function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/dashboard')
}

export async function getActivity(limit = 10, before?: number): Promise<ActivityEvent[]> {
  const data = await apiRequest<ActivityEvent[] | ListResponse<ActivityEvent>>(
    `/activity${query({ limit, before })}`,
  )
  return normalizeList(data)
}

// agents
export async function getAgents(): Promise<Agent[]> {
  const data = await apiRequest<Agent[] | ListResponse<Agent>>('/agents?limit=200')
  return normalizeList(data)
}

export async function getAgent(id: string): Promise<Agent> {
  return apiRequest<Agent>(`/agents/${encodeURIComponent(id)}`)
}

export async function createAgent(input: AgentInput): Promise<AgentCreated> {
  return post<AgentCreated>('/agents', input)
}

// policies
export async function getPolicies(): Promise<Policy[]> {
  const data = await apiRequest<Policy[] | ListResponse<Policy>>('/policies?limit=200')
  return normalizeList(data)
}

export async function getPolicy(id: string): Promise<Policy> {
  return apiRequest<Policy>(`/policies/${encodeURIComponent(id)}`)
}

export async function createPolicy(input: PolicyInput): Promise<Policy> {
  return post<Policy>('/policies', input)
}

export async function createPolicyVersion(id: string, input: PolicyInput): Promise<Policy> {
  return post<Policy>(`/policies/${encodeURIComponent(id)}/versions`, input)
}

// challenge packs
export async function getChallengePacks(): Promise<ChallengePack[]> {
  const data = await apiRequest<ChallengePack[] | ListResponse<ChallengePack>>('/challenge-packs')
  return normalizeList(data)
}

export async function getDefenseInDepth(): Promise<DefenseInDepth> {
  return apiRequest<DefenseInDepth>('/defense-in-depth')
}

// custom scenarios (simulations only)
export async function getCustomScenarios(): Promise<CustomScenario[]> {
  return apiRequest<CustomScenario[]>('/custom-scenarios')
}

export async function createCustomScenario(input: CustomScenarioInput): Promise<CustomScenario> {
  return post<CustomScenario>('/custom-scenarios', input)
}

export async function deleteCustomScenario(id: string): Promise<void> {
  await apiRequest<null>(`/custom-scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

// runs
export async function createRun(input: RunInput): Promise<RunSummary> {
  return post<RunSummary>('/runs', input)
}

// approvals ---------------------------------------------------------------
export async function getPendingApprovals(): Promise<Approval[]> {
  return apiRequest<Approval[]>('/approvals?status=pending')
}

export async function decideApproval(id: string, action: 'approve' | 'deny'): Promise<Approval> {
  return apiRequest<Approval>(`/approvals/${encodeURIComponent(id)}/${action}`, { method: 'POST' })
}

// auth --------------------------------------------------------------------
type SessionResponse = { token: string; expires_at: number; user: SessionUser }

export async function authChallenge(account: string) {
  return post<{ transaction: string; network_passphrase: string }>('/auth/challenge', { account })
}

export async function authVerify(transaction: string): Promise<SessionResponse> {
  return post<SessionResponse>('/auth/verify', { transaction })
}

export async function authGuest(): Promise<SessionResponse> {
  return post<SessionResponse>('/auth/guest', {})
}

export async function getRuns(
  filters: { agent_id?: string; status?: RunStatus; limit?: number; offset?: number } = {},
): Promise<RunSummary[]> {
  const data = await apiRequest<RunSummary[] | ListResponse<RunSummary>>(
    `/runs${query({ limit: 200, ...filters })}`,
  )
  return normalizeList(data)
}

export async function getRun(id: string): Promise<RunDetail> {
  return apiRequest<RunDetail>(`/runs/${encodeURIComponent(id)}`)
}

export async function getRunEvents(id: string, after?: number): Promise<RunEvent[]> {
  const data = await apiRequest<RunEvent[] | ListResponse<RunEvent>>(
    `/runs/${encodeURIComponent(id)}/events${query({ after })}`,
  )
  return normalizeList(data)
}

export async function getReport(id: string): Promise<Report> {
  return apiRequest<Report>(`/runs/${encodeURIComponent(id)}/report`)
}

export async function getEvidence(id: string): Promise<Evidence> {
  return apiRequest<Evidence>(`/runs/${encodeURIComponent(id)}/evidence`)
}

/** Absolute URL of the exact stored report bytes (hash these to verify). */
export function evidenceRawUrl(id: string): string {
  return `${API_BASE_URL}/api/runs/${encodeURIComponent(id)}/evidence/raw`
}

// leaderboard and transactions
export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const data = await apiRequest<LeaderboardEntry[] | ListResponse<LeaderboardEntry>>('/leaderboard')
  return normalizeList(data)
}

export async function getTransaction(hash: string): Promise<TransactionLookup> {
  return apiRequest<TransactionLookup>(`/transactions/${encodeURIComponent(hash)}`)
}

// ------------------------------------------------------------- run polling

export function isRunFinished(run: Pick<RunSummary, 'status'>): boolean {
  return run.status === 'completed' || run.status === 'failed'
}

/**
 * Polls GET /runs/{id} every `intervalMs` until the run is completed or failed.
 * Returns a stop function. Transient network errors are reported through
 * `onError` and polling continues; call stop() on unmount.
 */
export function pollRun(
  id: string,
  onUpdate: (run: RunDetail) => void,
  options: { intervalMs?: number; onError?: (error: unknown) => void } = {},
): () => void {
  const intervalMs = options.intervalMs ?? 1500
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const tick = async () => {
    if (stopped) return
    try {
      const run = await getRun(id)
      if (stopped) return
      onUpdate(run)
      if (isRunFinished(run)) return
    } catch (error) {
      options.onError?.(error)
    }
    if (!stopped) timer = setTimeout(tick, intervalMs)
  }

  void tick()

  return () => {
    stopped = true
    if (timer) clearTimeout(timer)
  }
}

