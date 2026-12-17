export const defaultApiOrigin = 'http://localhost:8080'

// Credentials may only ever be sent to a plain-HTTP loopback origin during development.
const loopbackHostnames: readonly string[] = ['localhost', '127.0.0.1', '[::1]']

export type ApiConfig = { enabled: true; origin: string } | { enabled: false }

export type ApiConfigInput = {
  // True only for non-production builds (import.meta.env.DEV).
  development: boolean
  // Raw VITE_API_ORIGIN; undefined selects the default.
  configuredOrigin: string | undefined
}

// Fails closed: any production build or invalid value disables credential transmission.
export function resolveApiConfig({ development, configuredOrigin }: ApiConfigInput): ApiConfig {
  if (!development) {
    return { enabled: false }
  }

  const candidate = configuredOrigin === undefined ? defaultApiOrigin : configuredOrigin
  return isAllowedApiOrigin(candidate) ? { enabled: true, origin: candidate } : { enabled: false }
}

export function isAllowedApiOrigin(value: string): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }

  return (
    url.protocol === 'http:' &&
    loopbackHostnames.includes(url.hostname) &&
    url.username === '' &&
    url.password === '' &&
    // Rejects paths, queries, fragments, trailing slashes and any other non-canonical form.
    value === url.origin
  )
}
