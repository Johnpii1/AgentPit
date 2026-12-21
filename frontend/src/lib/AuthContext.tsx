import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isConnected, requestAccess, signTransaction } from '@stellar/freighter-api'

import { authChallenge, authGuest, authVerify } from './api'
import {
  SESSION_CHANGED,
  clearSession,
  readMemorySession,
  readSession,
  saveSession,
  type SessionUser,
} from './session'

type AuthValue = {
  user: SessionUser | null
  signInWithWallet: () => Promise<void>
  signInAsGuest: () => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

function current(): SessionUser | null {
  return (readSession() ?? readMemorySession())?.user ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(current)

  useEffect(() => {
    const sync = () => setUser(current())
    window.addEventListener(SESSION_CHANGED, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SESSION_CHANGED, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const signInWithWallet = useCallback(async () => {
    const connected = await isConnected()
    if (connected.error || !connected.isConnected) {
      throw new Error('Freighter was not found. Install the Freighter extension, or continue as a guest.')
    }
    const access = await requestAccess()
    if (access.error || !access.address) {
      throw new Error('Freighter did not share an address. Approve the request and try again.')
    }
    const challenge = await authChallenge(access.address)
    const signed = await signTransaction(challenge.transaction, {
      networkPassphrase: challenge.network_passphrase,
      address: access.address,
    })
    if (signed.error || !signed.signedTxXdr) {
      throw new Error('The sign-in request was not signed.')
    }
    saveSession(await authVerify(signed.signedTxXdr))
  }, [])

  const signInAsGuest = useCallback(async () => {
    saveSession(await authGuest())
  }, [])

  const value = useMemo(
    () => ({ user, signInWithWallet, signInAsGuest, signOut: clearSession }),
    [user, signInWithWallet, signInAsGuest],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** Display strings for the signed-in person, shared by every sidebar. */
// eslint-disable-next-line react-refresh/only-export-components
export function useIdentity() {
  const { user } = useAuth()
  const wallet = user?.kind === 'wallet' && user.public_key
  return {
    initial: wallet ? 'W' : 'G',
    label: wallet ? `${user.public_key!.slice(0, 4)}…${user.public_key!.slice(-4)}` : 'Guest',
    sub: wallet ? 'Wallet sign-in' : 'Guest session',
    workspace: wallet ? 'Your workspace' : 'Guest workspace',
  }
}
