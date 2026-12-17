import { useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context'
import type { AuthSession } from '@/features/auth/auth-session'

type AuthProviderProps = {
  session: AuthSession
  children: ReactNode
}

export function AuthProvider({ session, children }: AuthProviderProps) {
  const state = useSyncExternalStore(session.subscribe, session.getState, session.getState)

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      account: state.status === 'authenticated' ? state.account : null,
      endedBySignOut: state.status === 'unauthenticated' && state.endedBySignOut,
      signIn: session.signIn,
      signOut: session.signOut,
      authenticatedFetch: session.request,
    }),
    [session, state],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
