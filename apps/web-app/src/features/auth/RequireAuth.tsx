import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { paths } from '@/app/paths'
import { useAuth } from '@/features/auth/auth-context'
import type { LoginRedirectState } from '@/features/auth/return-path'

// Renders nothing from the protected tree until authentication is established.
export function RequireAuth() {
  const { status, endedBySignOut } = useAuth()
  const { pathname } = useLocation()

  if (status !== 'authenticated') {
    const state: LoginRedirectState | null = endedBySignOut ? null : { from: pathname }
    return <Navigate to={paths.login} replace state={state} />
  }

  return <Outlet />
}
