import { describe, expect, it, vi } from 'vitest'
import { parseAccount } from '@/features/auth/account'
import { createAuthSession } from '@/features/auth/auth-session'
import {
  createFetchMock,
  createSignedInSession,
  createTestSession,
  jsonResponse,
  testAccount,
  testCredentials,
  testOrigin,
} from '@/test/auth'

describe('account parsing', () => {
  it('accepts an account with and without a church', () => {
    expect(parseAccount(testAccount)).toEqual(testAccount)
    expect(parseAccount({ ...testAccount, church: null })).toEqual({ ...testAccount, church: null })
  })

  it('ignores unknown fields and never infers a role', () => {
    const parsed = parseAccount({ ...testAccount, roles: ['ADMIN'], passwordHash: 'x' })
    expect(parsed).toEqual(testAccount)
  })

  it.each([
    null,
    'text',
    [],
    {},
    { ...testAccount, id: 'not-a-uuid' },
    { ...testAccount, email: '' },
    { ...testAccount, email: 5 },
    { id: testAccount.id, email: testAccount.email },
    { ...testAccount, church: {} },
    { ...testAccount, church: { id: 'x', name: 'Church' } },
    { ...testAccount, church: { id: testAccount.church.id, name: '' } },
    { ...testAccount, church: 'Church' },
  ])('rejects malformed account %j', (value) => {
    expect(parseAccount(value)).toBeUndefined()
  })
})

describe('auth session sign-in', () => {
  it('sends explicit UTF-8 Basic authorization to GET /api/auth/me with hardened fetch options', async () => {
    const fetchMock = createFetchMock()
    const session = createTestSession(fetchMock)

    const result = await session.signIn({ email: ' ñandú@example.com ', password: 'pässwörd:✓ ' })

    expect(result).toEqual({ status: 'success' })
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(`${testOrigin}/api/auth/me`)
    expect(init).toMatchObject({
      method: 'GET',
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
    })
    const bytes = new TextEncoder().encode('ñandú@example.com:pässwörd:✓ ')
    const expected = btoa(String.fromCharCode(...bytes))
    expect(new Headers(init?.headers).get('Authorization')).toBe(`Basic ${expected}`)
    expect(session.getState()).toEqual({ status: 'authenticated', account: testAccount })
  })

  it('exposes no credentials through state', async () => {
    const session = await createSignedInSession()

    expect(JSON.stringify(session.getState())).not.toContain(testCredentials.password)
    expect(JSON.stringify(session.getState())).not.toContain('Basic')
  })

  it('does not send anything when the configuration is disabled', async () => {
    const fetchMock = createFetchMock()
    const session = createAuthSession({ config: { enabled: false }, fetch: fetchMock })

    expect(await session.signIn(testCredentials)).toEqual({ status: 'failed', error: 'notConfigured' })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it.each([
    [401, 'invalidCredentials'],
    [403, 'forbidden'],
    [502, 'unavailable'],
    [503, 'unavailable'],
    [500, 'unexpected'],
    [404, 'unexpected'],
    [204, 'unexpected'],
  ] as const)('maps HTTP %i to %s without authenticating', async (status, error) => {
    const session = createTestSession(createFetchMock(() => new Response(null, { status })))

    expect(await session.signIn(testCredentials)).toEqual({ status: 'failed', error })
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it('treats network errors, including blocked redirects, as unavailable', async () => {
    const fetchMock = createFetchMock()
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const session = createTestSession(fetchMock)

    expect(await session.signIn(testCredentials)).toEqual({ status: 'failed', error: 'unavailable' })
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it.each([
    ['invalid JSON', () => new Response('<html>', { status: 200 })],
    ['wrong shape', () => jsonResponse({ id: 1 })],
    ['array', () => jsonResponse([testAccount])],
  ])('treats a 200 response with %s as unexpected', async (_name, respond) => {
    const session = createTestSession(createFetchMock(respond))

    expect(await session.signIn(testCredentials)).toEqual({ status: 'failed', error: 'unexpected' })
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it('ignores duplicate sign-ins while one is pending', async () => {
    let release: (response: Response) => void = () => {}
    const fetchMock = createFetchMock(() => new Promise<Response>((resolve) => (release = resolve)))
    const session = createTestSession(fetchMock)

    const first = session.signIn(testCredentials)
    expect(await session.signIn(testCredentials)).toEqual({ status: 'ignored' })
    release(jsonResponse(testAccount))

    expect(await first).toEqual({ status: 'success' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not restore authentication when a response arrives after sign-out', async () => {
    let release: (response: Response) => void = () => {}
    let signal: AbortSignal | null | undefined
    const fetchMock = vi.fn<typeof fetch>((_url, init) => {
      signal = init?.signal
      return new Promise<Response>((resolve) => (release = resolve))
    })
    const session = createTestSession(fetchMock)

    const pending = session.signIn(testCredentials)
    session.signOut()
    expect(signal?.aborted).toBe(true)
    release(jsonResponse(testAccount))

    expect(await pending).toEqual({ status: 'ignored' })
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
    await expect(session.request('/api/churches/x')).rejects.toThrow()
  })
})

describe('auth session authenticated requests', () => {
  it('adds the credentials only for same-origin API paths', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    const signInHeader = new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get('Authorization')

    await session.request('/api/churches/1', { method: 'GET' })

    const [url, init] = fetchMock.mock.calls[1] ?? []
    expect(url).toBe(`${testOrigin}/api/churches/1`)
    expect(new Headers(init?.headers).get('Authorization')).toBe(signInHeader)
    expect(init).toMatchObject({ credentials: 'omit', redirect: 'error', cache: 'no-store' })

    for (const path of ['//evil.example/api/x', 'https://evil.example/api/x', '/other', 'api/x']) {
      await expect(session.request(path)).rejects.toThrow()
    }
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it.each([
    '/api/../secret',
    '/api/./../secret',
    '/api/a/../../secret',
    '/api/%2e%2e/secret',
    '/api/%2E%2E/secret',
    '/api/.%2e/secret',
    '/api/%2e./secret',
    '/api/a/%2e%2e/%2e%2e/secret',
    '/api/..%2fsecret',
    '/api/a%2Fb',
    '/api/a%5cb',
    '/api\\..\\secret',
    '/api/..',
  ])('refuses %s because it does not resolve under /api/', async (path) => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)

    await expect(session.request(path)).rejects.toThrow()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('still allows normalized paths that stay under /api/', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)

    await session.request('/api/a/../churches/my?x=1')

    expect(fetchMock.mock.calls[1]?.[0]).toBe(`${testOrigin}/api/churches/my?x=1`)
  })

  it('does not let callers override credential-safety options', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)

    await session.request('/api/churches/1', {
      credentials: 'include',
      redirect: 'follow',
      cache: 'default',
      headers: { Authorization: 'Basic attacker' },
    })

    const init = fetchMock.mock.calls[1]?.[1]
    expect(init).toMatchObject({ credentials: 'omit', redirect: 'error', cache: 'no-store' })
    expect(new Headers(init?.headers).get('Authorization')).not.toBe('Basic attacker')
  })

  it('refuses requests when signed out', async () => {
    const fetchMock = createFetchMock()
    const session = createTestSession(fetchMock)

    await expect(session.request('/api/churches/1')).rejects.toThrow()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('clears the session on a 401 response', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }))

    const response = await session.request('/api/churches/1')

    expect(response.status).toBe(401)
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
    await expect(session.request('/api/churches/1')).rejects.toThrow()
  })

  it('keeps the session on 403 and returns it without treating it as success', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }))

    const response = await session.request('/api/elections/1')

    expect(response.status).toBe(403)
    expect(response.ok).toBe(false)
    expect(session.getState().status).toBe('authenticated')
  })

  it('aborts in-flight requests on sign-out and ignores their late responses', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    let release: (response: Response) => void = () => {}
    let signal: AbortSignal | null | undefined
    fetchMock.mockImplementationOnce((_url, init) => {
      signal = init?.signal
      return new Promise<Response>((resolve) => (release = resolve))
    })

    const pending = session.request('/api/churches/1')
    const settled = expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    session.signOut()
    expect(signal?.aborted).toBe(true)
    release(new Response(null, { status: 200 }))

    await settled
  })

  it('cancels a pending response body read on sign-out', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    let signal: AbortSignal | null | undefined
    // Like a real fetch, the body stream errors when the request signal aborts.
    fetchMock.mockImplementationOnce(async (_url, init) => {
      signal = init?.signal
      const body = new ReadableStream<Uint8Array>({
        start(stream) {
          signal?.addEventListener('abort', () => stream.error(new DOMException('Aborted', 'AbortError')))
        },
      })
      return new Response(body, { status: 200 })
    })

    const response = await session.request('/api/churches/1')
    const reading = response.text()
    const settled = expect(reading).rejects.toMatchObject({ name: 'AbortError' })
    expect(signal?.aborted).toBe(false)

    session.signOut()

    expect(signal?.aborted).toBe(true)
    await settled
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it('cancels a pending sign-in body read on sign-out and ignores the result', async () => {
    let signal: AbortSignal | null | undefined
    const fetchMock = createFetchMock()
    fetchMock.mockImplementationOnce(async (_url, init) => {
      signal = init?.signal
      const body = new ReadableStream<Uint8Array>({
        start(stream) {
          signal?.addEventListener('abort', () => stream.error(new DOMException('Aborted', 'AbortError')))
        },
      })
      return new Response(body, { status: 200 })
    })
    const session = createTestSession(fetchMock)

    const pending = session.signIn(testCredentials)
    await vi.waitFor(() => expect(signal).toBeDefined())
    session.signOut()

    expect(signal?.aborted).toBe(true)
    expect(await pending).toEqual({ status: 'ignored' })
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
  })

  it('releases the request once its body has been fully read', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    let signal: AbortSignal | null | undefined
    fetchMock.mockImplementationOnce(async (_url, init) => {
      signal = init?.signal
      return jsonResponse({ ok: true })
    })

    const response = await session.request('/api/churches/1')
    expect(await response.json()).toEqual({ ok: true })
    session.signOut()

    expect(response.status).toBe(200)
    expect(signal?.aborted).toBe(false)
  })

  it('does not let a stale 401 from an old session end a new session', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    let release: (response: Response) => void = () => {}
    fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => (release = resolve)))
    const stale = session.request('/api/churches/1')
    const settled = expect(stale).rejects.toMatchObject({ name: 'AbortError' })

    session.signOut()
    await session.signIn(testCredentials)
    release(new Response(null, { status: 401 }))

    await settled
    expect(session.getState().status).toBe('authenticated')
  })

  it('notifies subscribers of sign-in and sign-out', async () => {
    const session = createTestSession()
    const listener = vi.fn()
    const unsubscribe = session.subscribe(listener)

    await session.signIn(testCredentials)
    session.signOut()
    unsubscribe()
    session.signIn(testCredentials).catch(() => {})

    expect(listener).toHaveBeenCalledTimes(2)
  })
})
