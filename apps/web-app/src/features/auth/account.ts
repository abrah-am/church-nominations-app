export type Church = {
  id: string
  name: string
}

// Safe, non-secret account data exposed to the UI. No role is inferred from it.
export type Account = {
  id: string
  email: string
  church: Church | null
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && uuidPattern.test(value)
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function parseChurch(value: unknown): Church | null | undefined {
  if (value === null) {
    return null
  }
  if (isRecord(value) && isUuid(value['id']) && isNonBlankString(value['name'])) {
    return { id: value['id'], name: value['name'] }
  }
  return undefined
}

// Runtime validation of GET /api/auth/me: returns undefined for anything malformed.
export function parseAccount(value: unknown): Account | undefined {
  if (!isRecord(value) || !isUuid(value['id']) || !isNonBlankString(value['email'])) {
    return undefined
  }

  const church = parseChurch(value['church'])
  if (church === undefined) {
    return undefined
  }

  return { id: value['id'], email: value['email'], church }
}
