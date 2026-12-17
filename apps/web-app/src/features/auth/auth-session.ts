import { parseAccount, type Account } from '@/features/auth/account'
import type { ApiConfig } from '@/features/auth/api-origin'

export type AuthState =
  // endedBySignOut: the user signed out explicitly, so no route should be remembered for the next sign-in.
  | { status: 'unauthenticated'; endedBySignOut: boolean }
  | { status: 'authenticated'; account: Account }

export type SignInFailure =
  | 'invalidCredentials'
  | 'forbidden'
  | 'unavailable'
  | 'unexpected'
  | 'notConfigured'

export type SignInResult =
  // Ignored: a duplicate attempt, or one superseded by sign-out. Nothing changed.
  | { status: 'success' | 'ignored' }
  | { status: 'failed'; error: SignInFailure }

export type Credentials = {
  email: string
  password: string
}

export type AuthSession = {
  getState: () => AuthState
  subscribe: (listener: () => void) => () => void
  signIn: (credentials: Credentials) => Promise<SignInResult>
  signOut: () => void
  // The only way to use the credentials: same-origin API calls with the Authorization header added.
  request: (path: string, init?: RequestInit) => Promise<Response>
}

export type AuthSessionOptions = {
  config: ApiConfig
  // Defaults to the global fetch, resolved at call time.
  fetch?: typeof fetch
}

const initialState: AuthState = { status: 'unauthenticated', endedBySignOut: false }
const currentAccountPath = '/api/auth/me'

function abortError(): DOMException {
  return new DOMException('The request was aborted.', 'AbortError')
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function basicAuthorization({ email, password }: Credentials): string {
  const bytes = new TextEncoder().encode(`${email.trim()}:${password}`)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return `Basic ${btoa(binary)}`
}

// Re-exposes the body so the caller's reads end (and `release` runs) when the stream finishes,
// errors or is cancelled, including when the session aborts the underlying request.
function guardBody(response: Response, release: () => void): Response {
  if (!response.body) {
    release()
    return response
  }

  const reader = response.body.getReader()
  const body = new ReadableStream<Uint8Array>({
    async pull(stream) {
      try {
        const { done, value } = await reader.read()
        if (done) {
          release()
          stream.close()
        } else {
          stream.enqueue(value)
        }
      } catch (error) {
        release()
        stream.error(error)
      }
    },
    cancel(reason) {
      release()
      return reader.cancel(reason)
    },
  })

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  })
}

function failureForStatus(status: number): SignInFailure {
  if (status === 401) return 'invalidCredentials'
  if (status === 403) return 'forbidden'
  if (status === 502 || status === 503 || status === 504) return 'unavailable'
  return 'unexpected'
}

// Credentials live only inside this closure. No storage, URL, log or UI state ever receives them.
export function createAuthSession({ config, fetch: fetchImpl }: AuthSessionOptions): AuthSession {
  const listeners = new Set<() => void>()
  const inflight = new Set<AbortController>()
  let state: AuthState = initialState
  let authorization: string | null = null
  // Bumped whenever the session ends so late responses can never restore or affect a newer one.
  let generation = 0
  let pendingSignIn: object | null = null

  function send(input: string, init: RequestInit) {
    return (fetchImpl ?? globalThis.fetch.bind(globalThis))(input, init)
  }

  function setState(next: AuthState) {
    state = next
    listeners.forEach((listener) => listener())
  }

  function endSession(endedBySignOut: boolean) {
    generation += 1
    authorization = null
    pendingSignIn = null
    inflight.forEach((controller) => controller.abort())
    inflight.clear()
    if (state.status === 'authenticated' || state.endedBySignOut !== endedBySignOut) {
      setState({ status: 'unauthenticated', endedBySignOut })
    }
  }

  // Never follows redirects, never attaches ambient cookies, never caches. The controller stays
  // registered until the response body is finished, so sign-out also cancels pending body reads.
  async function guardedFetch(
    url: string,
    init: RequestInit,
    header: string,
    external?: AbortSignal | null,
  ) {
    const controller = new AbortController()
    inflight.add(controller)
    const forwardAbort = () => controller.abort()
    const release = () => {
      external?.removeEventListener('abort', forwardAbort)
      inflight.delete(controller)
    }
    if (external?.aborted) {
      controller.abort()
    } else {
      external?.addEventListener('abort', forwardAbort, { once: true })
    }

    let response: Response
    try {
      const headers = new Headers(init.headers)
      headers.set('Authorization', header)
      if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json')
      }
      response = await send(url, {
        ...init,
        headers,
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      })
    } catch (error) {
      release()
      throw error
    }

    return guardBody(response, release)
  }

  async function signIn(credentials: Credentials): Promise<SignInResult> {
    if (!config.enabled) {
      return { status: 'failed', error: 'notConfigured' }
    }
    if (pendingSignIn) {
      return { status: 'ignored' }
    }

    const attempt = {}
    pendingSignIn = attempt
    const startedGeneration = generation
    const header = basicAuthorization(credentials)

    try {
      const response = await guardedFetch(
        `${config.origin}${currentAccountPath}`,
        { method: 'GET' },
        header,
      )
      if (startedGeneration !== generation) {
        void response.body?.cancel().catch(() => {})
        return { status: 'ignored' }
      }
      if (response.status !== 200) {
        void response.body?.cancel().catch(() => {})
        return { status: 'failed', error: failureForStatus(response.status) }
      }

      let body: unknown
      try {
        body = await response.json()
      } catch {
        body = undefined
      }
      if (startedGeneration !== generation) {
        return { status: 'ignored' }
      }

      const account = parseAccount(body)
      if (!account) {
        return { status: 'failed', error: 'unexpected' }
      }

      authorization = header
      generation += 1
      setState({ status: 'authenticated', account })
      return { status: 'success' }
    } catch (error) {
      if (isAbortError(error) || startedGeneration !== generation) {
        return { status: 'ignored' }
      }
      return { status: 'failed', error: 'unavailable' }
    } finally {
      if (pendingSignIn === attempt) {
        pendingSignIn = null
      }
    }
  }

  async function request(path: string, init: RequestInit = {}): Promise<Response> {
    if (!config.enabled || authorization === null) {
      throw new Error('Not signed in.')
    }
    const url = new URL(path, config.origin)
    // Check the normalized pathname: dot segments (including %2e forms) are resolved by URL, and
    // encoded separators are refused outright. The raw path must also be absolute.
    if (
      url.origin !== config.origin ||
      !path.startsWith('/api/') ||
      !url.pathname.startsWith('/api/') ||
      /%2f|%5c/i.test(url.pathname)
    ) {
      throw new Error('Requests are only allowed to the configured API origin.')
    }

    const startedGeneration = generation
    const response = await guardedFetch(url.href, init, authorization, init.signal)
    if (startedGeneration !== generation) {
      void response.body?.cancel().catch(() => {})
      throw abortError()
    }
    if (response.status === 401) {
      endSession(false)
    }
    return response
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    signIn,
    signOut: () => endSession(true),
    request,
  }
}
