import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { messages, type Locale } from '@/i18n/messages'
import { createFetchMock, createTestSession, renderApp, type FetchMock } from '@/test/auth'

function renderLogin(locale: Locale = 'en', fetchMock: FetchMock = createFetchMock()) {
  return renderApp('/login', { locale, session: createTestSession(fetchMock) })
}

function emailField(locale: Locale = 'en') {
  return screen.getByLabelText(messages[locale].loginEmailLabel)
}

function passwordField(locale: Locale = 'en') {
  return screen.getByLabelText(messages[locale].loginPasswordLabel)
}

function submitButton(locale: Locale = 'en') {
  return screen.getByRole('button', { name: messages[locale].loginSubmit })
}

function expectNoShell() {
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: messages.en.openNavigation })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Nominations' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()
}

describe('login page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders /login as a sign-in card outside the application shell', () => {
    renderLogin()

    expect(screen.getByRole('heading', { level: 1, name: messages.en.loginTitle })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expectNoShell()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('provides labeled email and masked password fields with sign-in autocomplete semantics', () => {
    renderLogin()

    const email = emailField()
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('name', 'email')
    expect(email).toHaveAttribute('autocomplete', 'email')
    expect(email).toBeRequired()

    const password = passwordField()
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveAttribute('name', 'password')
    expect(password).toHaveAttribute('autocomplete', 'current-password')
    expect(password).toBeRequired()
    expect(password).not.toHaveAttribute('minlength')
    expect(password).not.toHaveAttribute('maxlength')

    expect(submitButton()).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('combobox', { name: messages.en.languageLabel })).toBeInTheDocument()
  })

  it('accepts pasted credentials', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(emailField())
    await user.paste('pasted@example.com')
    await user.click(passwordField())
    await user.paste('pasted-secret')

    expect(emailField()).toHaveValue('pasted@example.com')
    expect(passwordField()).toHaveValue('pasted-secret')
  })

  it('shows localized required errors on empty submission and focuses the email field', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(submitButton())

    const email = emailField()
    const password = passwordField()
    expect(email).toHaveFocus()
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(messages.en.loginEmailRequired)
    expect(password).toHaveAttribute('aria-invalid', 'true')
    expect(password).toHaveAccessibleDescription(messages.en.loginPasswordRequired)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('rejects a malformed email and leaves a filled password untouched', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(emailField(), 'not-an-email')
    await user.type(passwordField(), 'dummy-password')
    await user.click(submitButton())

    expect(emailField()).toHaveFocus()
    expect(emailField()).toHaveAccessibleDescription(messages.en.loginEmailInvalid)
    expect(passwordField()).not.toHaveAttribute('aria-invalid')
    expect(passwordField()).toHaveValue('dummy-password')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('focuses the password field when it is the only invalid field', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(emailField(), 'admin@example.com')
    await user.click(submitButton())

    expect(passwordField()).toHaveFocus()
    expect(passwordField()).toHaveAccessibleDescription(messages.en.loginPasswordRequired)
    expect(emailField()).not.toHaveAttribute('aria-invalid')
  })

  it('clears a field error once the user edits that field', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(submitButton())
    expect(emailField()).toHaveAttribute('aria-invalid', 'true')

    await user.type(emailField(), 'a')

    expect(emailField()).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText(messages.en.loginEmailRequired)).not.toBeInTheDocument()
    expect(passwordField()).toHaveAttribute('aria-invalid', 'true')
  })

  it('switches language in place, keeping typed input and translating errors', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(emailField(), 'bad-email')
    await user.type(passwordField(), 'dummy-password')
    await user.click(submitButton())
    expect(emailField()).toHaveAccessibleDescription(messages.en.loginEmailInvalid)

    await user.selectOptions(screen.getByRole('combobox', { name: messages.en.languageLabel }), 'es')

    expect(screen.getByRole('heading', { level: 1, name: messages.es.loginTitle })).toBeInTheDocument()
    expect(emailField('es')).toHaveValue('bad-email')
    expect(passwordField('es')).toHaveValue('dummy-password')
    expect(emailField('es')).toHaveAccessibleDescription(messages.es.loginEmailInvalid)
    expect(screen.queryByText(messages.en.loginEmailInvalid)).not.toBeInTheDocument()
    expect(submitButton('es')).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(document.documentElement.lang).toBe('es')
  })
})

describe('login submission', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>, locale: Locale = 'en') {
    await user.type(emailField(locale), 'Admin@Example.com')
    await user.type(passwordField(locale), ' dummy-password ')
    await user.click(submitButton(locale))
  }

  it('does not call the API when local validation fails', async () => {
    const user = userEvent.setup()
    const fetchMock = createFetchMock()
    renderLogin('en', fetchMock)

    await user.click(submitButton())
    await user.type(emailField(), 'not-an-email')
    await user.type(passwordField(), 'dummy-password')
    await user.click(submitButton())

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('signs in with the entered email and unchanged password, then opens Nominations', async () => {
    const user = userEvent.setup()
    const fetchMock = createFetchMock()
    renderLogin('en', fetchMock)

    await fillAndSubmit(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/nominations')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe('http://localhost:8080/api/auth/me')
    const authorization = new Headers(init?.headers).get('Authorization')
    expect(authorization).toBe(`Basic ${btoa('Admin@Example.com: dummy-password ')}`)
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
    expect(document.body.textContent).not.toContain('dummy-password')
  })

  it('shows a pending state, blocks duplicate submissions and clears the password afterwards', async () => {
    const user = userEvent.setup()
    let release: (response: Response) => void = () => {}
    const fetchMock = createFetchMock(
      () => new Promise<Response>((resolve) => (release = resolve)),
    )
    renderLogin('en', fetchMock)

    await fillAndSubmit(user)

    expect(screen.getByRole('status')).toHaveTextContent(messages.en.loginPending)
    expect(submitButton()).toBeDisabled()
    await user.type(passwordField(), '{Enter}')
    await user.click(submitButton())
    expect(fetchMock).toHaveBeenCalledTimes(1)

    release(new Response('{}', { status: 401 }))

    expect(await screen.findByRole('alert')).toHaveTextContent(messages.en.loginErrorInvalidCredentials)
    expect(passwordField()).toHaveValue('')
    expect(emailField()).toHaveValue('Admin@Example.com')
    expect(submitButton()).toBeEnabled()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it.each([
    [401, 'loginErrorInvalidCredentials'],
    [403, 'loginErrorForbidden'],
    [503, 'loginErrorUnavailable'],
    [500, 'loginErrorUnexpected'],
  ] as const)('shows a localized message for HTTP %i without leaking server text', async (status, key) => {
    const user = userEvent.setup()
    const fetchMock = createFetchMock(
      () => new Response('stack trace: SecretServerDetail', { status }),
    )
    renderLogin('es', fetchMock)

    await fillAndSubmit(user, 'es')

    expect(await screen.findByRole('alert')).toHaveTextContent(messages.es[key])
    expect(document.body.textContent).not.toContain('SecretServerDetail')
    expect(passwordField('es')).toHaveValue('')
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('reports network failures and malformed responses without signing in', async () => {
    const user = userEvent.setup()
    const fetchMock = createFetchMock()
    renderLogin('en', fetchMock)

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await fillAndSubmit(user)
    expect(await screen.findByRole('alert')).toHaveTextContent(messages.en.loginErrorUnavailable)

    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ email: 'a@b.co' }), { status: 200 }))
    await user.type(passwordField(), 'dummy-password')
    await user.click(submitButton())
    expect(await screen.findByRole('alert')).toHaveTextContent(messages.en.loginErrorUnexpected)
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('translates the failure message when switching language', async () => {
    const user = userEvent.setup()
    renderLogin('en', createFetchMock(() => new Response('', { status: 401 })))

    await fillAndSubmit(user)
    expect(await screen.findByRole('alert')).toHaveTextContent(messages.en.loginErrorInvalidCredentials)
    await user.selectOptions(screen.getByRole('combobox', { name: messages.en.languageLabel }), 'es')

    expect(screen.getByRole('alert')).toHaveTextContent(messages.es.loginErrorInvalidCredentials)
  })

  it('clears the failure message when the user edits a field', async () => {
    const user = userEvent.setup()
    renderLogin('en', createFetchMock(() => new Response('', { status: 401 })))

    await fillAndSubmit(user)
    await screen.findByRole('alert')
    await user.type(passwordField(), 'x')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
