export type SessionUser = {
  id: string
  kind: 'wallet' | 'guest'
  public_key: string | null
  created_at: string
}

type Stored = { token: string; expires_at: number; user: SessionUser }

let memory: Stored | null = null // used only when browser storage is blocked
const KEY = 'agentpit-session'
export const SESSION_CHANGED = 'agentpit-session-changed'

export function readSession(): Stored | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Stored
    if (!parsed?.token || parsed.expires_at * 1000 < Date.now()) return null
    return parsed
  } catch {
    return null
  }
}

export function getSessionToken(): string | null {
  return (readSession() ?? memory)?.token ?? null
}

export function saveSession(session: Stored): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(session))
  } catch {
    /* storage blocked: the session lasts until the page is closed */
    memory = session
  }
  window.dispatchEvent(new Event(SESSION_CHANGED))
}

export function clearSession(): void {
  memory = null
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(SESSION_CHANGED))
}

export function readMemorySession(): Stored | null {
  return memory
}
