import { findDestination } from '@/app/navigation'
import { defaultPath } from '@/app/paths'

// Router state carrying the originally requested protected path; never a URL parameter or storage.
export type LoginRedirectState = { from: string }

// Only an exact known internal destination path is accepted; everything else yields the default.
export function safeReturnPath(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return defaultPath
  }
  const from = state.from
  if (
    typeof from !== 'string' ||
    !/^\/[A-Za-z0-9/_-]*$/.test(from) ||
    from.startsWith('//') ||
    !findDestination(from)
  ) {
    return defaultPath
  }
  return from
}
