import { createContext, useContext } from 'react'
import type { Account } from '@/features/auth/account'
import type { AuthSession, Credentials, SignInResult } from '@/features/auth/auth-session'

// Safe view for the UI: account data and actions only, never raw credentials.
export type AuthContextValue = {
  status: 'unauthenticated' | 'authenticated'
  account: Account | null
  endedBySignOut: boolean
  signIn: (credentials: Credentials) => Promise<SignInResult>
  signOut: () => void
  authenticatedFetch: AuthSession['request']
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return value
}
