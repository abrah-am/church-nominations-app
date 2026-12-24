import type { Church } from '@/features/auth/account'
import { useAuth } from '@/features/auth/auth-context'

// The church of the signed-in account, or null without one (or when signed out). Derived from the
// auth session, so it is cleared on sign-out and never stored or inferred as a permission.
export function useCurrentChurch(): Church | null {
  return useAuth().account?.church ?? null
}
