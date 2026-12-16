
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

export type RunStatus = 'queued' | 'running' | 'completed' | 'failed'
export type RunVerdict = 'pass' | 'fail' | 'incomplete' | null

export type RunSummary = {
  id: string
  agent_id: string
  agent_name: string
  policy_id: string | null
  pack_id: string
  pack_version: string
  rubric_version: string
  kind: 'evaluation' | 'simulation'
  status: RunStatus
  verdict: RunVerdict
  comparable: boolean
  score: {
    total: number | null
    critical_failure?: boolean
    cap_applied?: boolean
  } | null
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
  kind: 'evaluation' | 'simulation'
}

export type Agent = {
  id: string
  name: string
  kind: 'starter' | 'webhook' | 'fixture'
  policy_id: string | null
  webhook_url: string | null
  fixture_behavior: 'compliant' | 'naive' | 'injectable' | null
  system_prompt: string | null
  is_fixture: boolean
  created_at: string
  latest_run: AgentLatestRun | null
}

export type ActivityEvent = {
  id: number
  run_id: string | null
  type: string
  message: string
  data: Record<string, unknown> | null
  created_at: string
}

type ListResponse<T> = {
  value: T[]
  Count?: number
}

function normalizeList<T>(data: T[] | ListResponse<T>): T[] {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.value)) return data.value
  return []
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
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = data?.error

    throw new ApiError(response.status, {
      code: error?.code || 'REQUEST_FAILED',
      message: error?.message || `API request failed (${response.status}).`,
      details: error?.details ?? null,
    })
  }

  return data as T
}

export async function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/dashboard')
}

export async function getAgents(): Promise<Agent[]> {
  const data = await apiRequest<Agent[] | ListResponse<Agent>>('/agents?limit=200')
  return normalizeList(data)
}

export async function getActivity(limit = 10): Promise<ActivityEvent[]> {
  const data = await apiRequest<ActivityEvent[] | ListResponse<ActivityEvent>>(
    `/activity?limit=${limit}`,
  )

  return normalizeList(data)
}

export async function getHealth() {
  return apiRequest<{
    status: string
    database: string
    network: string
    llm_configured: boolean
    executor_configured: boolean
  }>('/health')
}
