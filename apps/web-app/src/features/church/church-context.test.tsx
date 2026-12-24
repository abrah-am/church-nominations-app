import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { useCurrentChurch } from '@/features/church/current-church'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { messages } from '@/i18n/messages'
import {
  createFetchMock,
  createTestSession,
  jsonResponse,
  renderApp,
  testAccount,
  testCredentials,
} from '@/test/auth'

const otherChurch = { id: '0b3c1d5e-8a47-4f6b-9d2c-5e7f8a9b0c1d', name: 'Grace Fellowship' }
const noChurchAccount = { ...testAccount, email: 'member@example.com', church: null }

async function signedInSession(account: unknown = testAccount) {
  const session = createTestSession(createFetchMock(() => jsonResponse(account)))
  await session.signIn(testCredentials)
  return session
}

const header = () => within(screen.getByRole('banner'))
const nominationsHeading = () => screen.queryByRole('heading', { level: 1, name: 'Nominations' })

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('current church in the header', () => {
  it.each([
    ['en', messages.en.churchLabel],
    ['es', messages.es.churchLabel],
  ] as const)('shows the account church with a localized label (%s)', async (locale, label) => {
    renderApp('/nominations', { session: await signedInSession(), locale })

    expect(header().getByText(testAccount.church.name)).toBeInTheDocument()
    expect(header().getByText(label)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: messages[locale].navNominations })).toBeInTheDocument()
  })

  it('shows the church on every route inside the shell', async () => {
    renderApp('/settings', { session: await signedInSession() })

    expect(header().getByText(testAccount.church.name)).toBeInTheDocument()
  })

  it('renders a long church name in full without truncating it', async () => {
    const name = `${'Congregación Evangélica Internacional '.repeat(5)}del Valle`.trim()
    renderApp('/nominations', {
      session: await signedInSession({ ...testAccount, church: { ...testAccount.church, name } }),
    })

    expect(header().getByText(name)).toBeInTheDocument()
  })
})

describe('account without a church', () => {
  it.each(['en', 'es'] as const)('shows a localized empty state instead of Nominations (%s)', async (locale) => {
    const copy = messages[locale]
    renderApp('/nominations', { session: await signedInSession(noChurchAccount), locale })

    expect(screen.getByRole('heading', { level: 1, name: copy.noChurchTitle })).toBeInTheDocument()
    expect(screen.getByText(copy.noChurchDescription)).toBeInTheDocument()
    expect(header().getByText(copy.noChurchLabel)).toBeInTheDocument()
    expect(screen.queryByText(copy.placeholderDescription)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: copy.navNominations })).not.toBeInTheDocument()
  })

  it('keeps Settings and sign out available', async () => {
    const user = userEvent.setup()
    renderApp('/', { session: await signedInSession(noChurchAccount) })

    const sidebar = within(screen.getByRole('complementary', { name: messages.en.sidebarLabel }))
    await user.click(sidebar.getByRole('link', { name: 'Settings' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByText(messages.en.placeholderDescription)).toBeInTheDocument()

    await user.click(sidebar.getByRole('button', { name: messages.en.signOut }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('does not grant church-dependent content to a church-less account that deep-links', async () => {
    renderApp('/nominations/anything', { session: await signedInSession(noChurchAccount) })

    expect(nominationsHeading()).not.toBeInTheDocument()
    expect(screen.queryByText(messages.en.placeholderDescription)).not.toBeInTheDocument()
  })
})

describe('church context lifecycle', () => {
  async function signIn(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText(messages.en.loginEmailLabel), testCredentials.email)
    await user.type(screen.getByLabelText(messages.en.loginPasswordLabel), testCredentials.password)
    await user.click(screen.getByRole('button', { name: messages.en.loginSubmit }))
  }

  it('clears on sign out and never reaches browser storage', async () => {
    const user = userEvent.setup()
    renderApp('/nominations', { session: await signedInSession() })
    expect(header().getByText(testAccount.church.name)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: messages.en.signOut }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(document.body.textContent).not.toContain(testAccount.church.name)
    const stored = JSON.stringify({ ...window.localStorage, ...window.sessionStorage })
    expect(stored).not.toContain(testAccount.church.name)
    expect(stored).not.toContain(testAccount.church.id)
    expect(document.cookie).toBe('')
  })

  it('shows only the new account church when another account signs in', async () => {
    const user = userEvent.setup()
    let account: unknown = testAccount
    const session = createTestSession(createFetchMock(() => jsonResponse(account)))
    await session.signIn(testCredentials)
    renderApp('/nominations', { session })
    expect(header().getByText(testAccount.church.name)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: messages.en.signOut }))
    account = { ...testAccount, id: otherChurch.id, email: 'other@example.com', church: otherChurch }
    await signIn(user)

    // Sign-in is asynchronous and the login page has its own banner, so retry the whole header lookup.
    await waitFor(() => expect(header().getByText(otherChurch.name)).toBeInTheDocument())
    expect(screen.getByTestId('location')).toHaveTextContent('/nominations')
    expect(header().queryByText(testAccount.church.name)).not.toBeInTheDocument()
    expect(screen.queryByText(testAccount.church.name)).not.toBeInTheDocument()
    expect(nominationsHeading()).toBeInTheDocument()
  })

  it('does not keep the previous church when the next account has none', async () => {
    const user = userEvent.setup()
    let account: unknown = testAccount
    const session = createTestSession(createFetchMock(() => jsonResponse(account)))
    await session.signIn(testCredentials)
    renderApp('/nominations', { session })

    await user.click(screen.getByRole('button', { name: messages.en.signOut }))
    account = noChurchAccount
    await signIn(user)

    expect(await screen.findByRole('heading', { level: 1, name: messages.en.noChurchTitle })).toBeInTheDocument()
    expect(screen.queryByText(testAccount.church.name)).not.toBeInTheDocument()
    expect(nominationsHeading()).not.toBeInTheDocument()
  })
})

describe('useCurrentChurch', () => {
  function Probe() {
    const church = useCurrentChurch()
    return <output>{church ? `${church.id}|${church.name}` : 'none'}</output>
  }

  function renderProbe(session: Awaited<ReturnType<typeof signedInSession>>) {
    return render(
      <LocaleProvider initialLocale="en">
        <AuthProvider session={session}>
          <Probe />
        </AuthProvider>
      </LocaleProvider>,
    )
  }

  it('returns the validated account church, or null without one', async () => {
    const { unmount } = renderProbe(await signedInSession())
    expect(screen.getByRole('status')).toHaveTextContent(`${testAccount.church.id}|${testAccount.church.name}`)
    unmount()

    renderProbe(await signedInSession(noChurchAccount))
    expect(screen.getByRole('status')).toHaveTextContent('none')
  })
})
