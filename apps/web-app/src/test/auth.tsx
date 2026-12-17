import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi, type Mock } from 'vitest'
import { AppRoutes } from '@/app/routes'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { createAuthSession, type AuthSession } from '@/features/auth/auth-session'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import type { Locale } from '@/i18n/messages'
import { LocationProbe } from '@/test/LocationProbe'

export const testOrigin = 'http://localhost:8080'

export const testAccount = {
  id: '3f2b8f0a-5d6e-4c1a-9b7e-1a2b3c4d5e6f',
  email: 'admin@example.com',
  church: { id: '7c9e6679-7425-40de-944b-e07fc1f90ae7', name: 'Test Church' },
}

export const testCredentials = { email: 'admin@example.com', password: 'dummy-password' }

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export type FetchMock = Mock<typeof fetch>

export function createFetchMock(
  handler: () => Response | Promise<Response> = () => jsonResponse(testAccount),
): FetchMock {
  return vi.fn<typeof fetch>(async () => handler())
}

export function createTestSession(fetchMock: FetchMock = createFetchMock()): AuthSession {
  return createAuthSession({ config: { enabled: true, origin: testOrigin }, fetch: fetchMock })
}

export async function createSignedInSession(fetchMock?: FetchMock): Promise<AuthSession> {
  const session = createTestSession(fetchMock)
  await session.signIn(testCredentials)
  return session
}

type RenderOptions = {
  locale?: Locale
  session: AuthSession
}

export function renderApp(path: string, { locale = 'en', session }: RenderOptions) {
  return render(
    <LocaleProvider initialLocale={locale}>
      <AuthProvider session={session}>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
          <LocationProbe />
        </MemoryRouter>
      </AuthProvider>
    </LocaleProvider>,
  )
}

export async function renderSignedIn(path: string, locale: Locale = 'en') {
  const session = await createSignedInSession()
  return { session, ...renderApp(path, { locale, session }) }
}
