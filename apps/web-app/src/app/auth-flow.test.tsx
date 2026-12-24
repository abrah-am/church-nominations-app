import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/app/routes'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { messages } from '@/i18n/messages'
import {
  createFetchMock,
  createSignedInSession,
  createTestSession,
  renderApp,
  testAccount,
  testCredentials,
} from '@/test/auth'

const protectedHeading = (name: string) => screen.queryByRole('heading', { level: 1, name })

function expectLoginOnly() {
  expect(screen.getByRole('heading', { level: 1, name: messages.en.loginTitle })).toBeInTheDocument()
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  expect(protectedHeading('Nominations')).not.toBeInTheDocument()
  expect(protectedHeading('Settings')).not.toBeInTheDocument()
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('protected routes', () => {
  it.each(['/', '/nominations', '/settings', '/unknown', '/settings/extra'])(
    'redirects unauthenticated access to %s to /login without rendering protected content',
    (path) => {
      renderApp(path, { session: createTestSession() })

      expect(screen.getByTestId('location')).toHaveTextContent('/login')
      expectLoginOnly()
    },
  )

  it('returns to the originally requested known route after sign-in', async () => {
    const user = userEvent.setup()
    renderApp('/settings', { session: createTestSession() })

    await user.type(screen.getByLabelText(messages.en.loginEmailLabel), testCredentials.email)
    await user.type(screen.getByLabelText(messages.en.loginPasswordLabel), testCredentials.password)
    await user.click(screen.getByRole('button', { name: messages.en.loginSubmit }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/settings')
  })

  it.each(['/', '/unknown'])('uses /nominations after sign-in when the requested path %s is not a destination', async (path) => {
    const user = userEvent.setup()
    renderApp(path, { session: createTestSession() })

    await user.type(screen.getByLabelText(messages.en.loginEmailLabel), testCredentials.email)
    await user.type(screen.getByLabelText(messages.en.loginPasswordLabel), testCredentials.password)
    await user.click(screen.getByRole('button', { name: messages.en.loginSubmit }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/nominations')
  })

  it('redirects an authenticated visit to /login to the default route', async () => {
    const session = await createSignedInSession()
    renderApp('/login', { session })

    expect(screen.getByTestId('location')).toHaveTextContent('/nominations')
    expect(screen.getByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
  })

  it('ignores a forged external return target in router state', async () => {
    const session = await createSignedInSession()
    render(
      <LocaleProvider initialLocale="en">
        <AuthProvider session={session}>
          <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '//evil.example' } }]}>
            <AppRoutes />
            <Location />
          </MemoryRouter>
        </AuthProvider>
      </LocaleProvider>,
    )

    expect(screen.getByTestId('location')).toHaveTextContent('/nominations')
  })

  it('shows account data in the shell without exposing credentials', async () => {
    const session = await createSignedInSession()
    renderApp('/nominations', { session })

    expect(screen.getByText(testAccount.email)).toBeInTheDocument()
    expect(document.body.textContent).not.toContain(testCredentials.password)
  })

  it('signs in an account that has no church and shows the empty state instead of Nominations', async () => {
    const session = createTestSession(
      createFetchMock(() => Response.json({ ...testAccount, church: null })),
    )
    await session.signIn(testCredentials)
    renderApp('/nominations', { session })

    expect(session.getState().status).toBe('authenticated')
    expect(screen.getByRole('heading', { level: 1, name: messages.en.noChurchTitle })).toBeInTheDocument()
  })
})

function Location() {
  const { pathname } = useLocation()
  return <span data-testid="location">{pathname}</span>
}

function Back() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => void navigate(-1)}>
      history back
    </button>
  )
}

describe('sign out', () => {
  it('clears the session, returns to /login and keeps protected content closed on back navigation', async () => {
    const user = userEvent.setup()
    const session = await createSignedInSession()
    render(
      <LocaleProvider initialLocale="en">
        <AuthProvider session={session}>
          <MemoryRouter initialEntries={['/nominations', '/settings']} initialIndex={1}>
            <AppRoutes />
            <Location />
            <Back />
          </MemoryRouter>
        </AuthProvider>
      </LocaleProvider>,
    )

    await user.click(screen.getByRole('button', { name: messages.en.signOut }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expectLoginOnly()
    expect(session.getState()).toMatchObject({ status: 'unauthenticated' })
    expect(screen.queryByText(testAccount.email)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'history back' }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expectLoginOnly()
  })

  it('does not carry the previous route into the next sign-in', async () => {
    const user = userEvent.setup()
    const session = await createSignedInSession()
    renderApp('/settings', { session })

    await user.click(screen.getByRole('button', { name: messages.en.signOut }))
    await user.type(screen.getByLabelText(messages.en.loginEmailLabel), testCredentials.email)
    await user.type(screen.getByLabelText(messages.en.loginPasswordLabel), testCredentials.password)
    await user.click(screen.getByRole('button', { name: messages.en.loginSubmit }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
  })

  it('offers localized sign out from the mobile navigation sheet', async () => {
    const user = userEvent.setup()
    const session = await createSignedInSession()
    renderApp('/nominations', { session, locale: 'es' })

    await user.click(screen.getByRole('button', { name: messages.es.openNavigation }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: messages.es.signOut }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('keeps the chosen language preference and leaves storage free of auth data', async () => {
    const user = userEvent.setup()
    const session = await createSignedInSession()
    renderApp('/nominations', { session })
    await user.selectOptions(screen.getByRole('combobox', { name: messages.en.languageLabel }), 'es')

    await user.click(screen.getByRole('button', { name: messages.es.signOut }))

    expect(window.localStorage.getItem('onebody.locale')).toBe('es')
    expect(window.localStorage.length).toBe(1)
    expect(window.sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
    expect(screen.getByRole('heading', { level: 1, name: messages.es.loginTitle })).toBeInTheDocument()
  })

  it('returns to /login when an authenticated API call receives 401', async () => {
    const fetchMock = createFetchMock()
    const session = await createSignedInSession(fetchMock)
    renderApp('/settings', { session })
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }))

    await act(async () => {
      await session.request('/api/churches/1')
    })

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expectLoginOnly()
  })
})

describe('reload', () => {
  it('requires signing in again because nothing survives a new session', async () => {
    const first = await createSignedInSession()
    expect(first.getState().status).toBe('authenticated')

    renderApp('/nominations', { session: createTestSession() })

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expectLoginOnly()
  })
})
