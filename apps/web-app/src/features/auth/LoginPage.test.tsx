import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/app/routes'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { messages, type Locale } from '@/i18n/messages'

function LocationProbe() {
  const { pathname, search } = useLocation()
  return <span data-testid="location">{`${pathname}${search}`}</span>
}

function renderLogin(locale: Locale = 'en') {
  return render(
    <LocaleProvider initialLocale={locale}>
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
        <LocationProbe />
      </MemoryRouter>
    </LocaleProvider>,
  )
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

  it('reports that authentication is not connected on valid submission without navigating or sending anything', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const xhrOpen = vi.spyOn(XMLHttpRequest.prototype, 'open')
    renderLogin()

    await user.type(emailField(), 'admin@example.com')
    await user.type(passwordField(), 'dummy-password{Enter}')

    expect(screen.getByRole('status')).toHaveTextContent(messages.en.loginNotConnected)
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(screen.getByRole('heading', { level: 1, name: messages.en.loginTitle })).toBeInTheDocument()
    expectNoShell()
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrOpen).not.toHaveBeenCalled()
    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
    expect(emailField()).not.toHaveAttribute('aria-invalid')
    expect(passwordField()).not.toHaveAttribute('aria-invalid')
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

  it('translates the not-connected status when switching language after submission', async () => {
    const user = userEvent.setup()
    renderLogin('es')

    await user.type(emailField('es'), 'admin@example.com')
    await user.type(passwordField('es'), 'dummy-password')
    await user.click(submitButton('es'))
    expect(screen.getByRole('status')).toHaveTextContent(messages.es.loginNotConnected)

    await user.selectOptions(screen.getByRole('combobox', { name: messages.es.languageLabel }), 'en')

    expect(screen.getByRole('status')).toHaveTextContent(messages.en.loginNotConnected)
    expect(emailField()).toHaveValue('admin@example.com')
  })
})

describe('existing routes alongside login', () => {
  function renderAt(path: string) {
    return render(
      <LocaleProvider initialLocale="en">
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
          <LocationProbe />
        </MemoryRouter>
      </LocaleProvider>,
    )
  }

  it.each([
    ['/', '/nominations', 'Nominations'],
    ['/nominations', '/nominations', 'Nominations'],
    ['/settings', '/settings', 'Settings'],
    ['/unknown', '/nominations', 'Nominations'],
  ])('keeps %s inside the shell at %s without redirecting to login', (entry, resolved, heading) => {
    renderAt(entry)

    expect(screen.getByTestId('location')).toHaveTextContent(resolved)
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: messages.en.sidebarLabel })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: messages.en.loginTitle })).not.toBeInTheDocument()
  })

  it('does not advertise login in the shell navigation', () => {
    renderAt('/nominations')

    expect(screen.queryByRole('link', { name: messages.en.loginTitle })).not.toBeInTheDocument()
  })
})
