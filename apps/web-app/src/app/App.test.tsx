import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/app/routes'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { messages, type Locale } from '@/i18n/messages'

function renderApp(path: string, locale: Locale = 'en') {
  return render(
    <LocaleProvider initialLocale={locale}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </LocaleProvider>,
  )
}

function sidebarNavigation() {
  return within(screen.getByRole('complementary', { name: messages.en.sidebarLabel }))
}

describe('application shell routing', () => {
  it('sends the default route to Nominations and marks it as the current destination', () => {
    renderApp('/')

    expect(screen.getByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
    expect(sidebarNavigation().getByRole('link', { name: 'Nominations' })).toHaveAttribute('aria-current', 'page')
    expect(sidebarNavigation().getByRole('link', { name: 'Settings' })).not.toHaveAttribute('aria-current')
  })

  it('redirects unknown routes to Nominations', () => {
    renderApp('/elections/2027')

    expect(screen.getByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
  })

  it('offers only Nominations and Settings in the sidebar', () => {
    renderApp('/')

    const links = sidebarNavigation()
      .getAllByRole('link')
      .filter((link) => link.closest('nav'))
    expect(links.map((link) => link.textContent)).toEqual(['Nominations', 'Settings'])
  })

  it('moves active indication to Settings after navigating', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(sidebarNavigation().getByRole('link', { name: 'Settings' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
    expect(sidebarNavigation().getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
    expect(sidebarNavigation().getByRole('link', { name: 'Nominations' })).not.toHaveAttribute('aria-current')
  })

  it('exposes a skip link that targets the main landmark', () => {
    renderApp('/')

    const skipLink = screen.getByRole('link', { name: messages.en.skipToMainContent })
    expect(skipLink).toHaveAttribute('href', '#main-content')
    const main = screen.getByRole('main', { name: messages.en.mainContentLabel })
    expect(main).toHaveAttribute('id', 'main-content')
    expect(main).toHaveAttribute('tabindex', '-1')
  })
})

describe('application shell localization', () => {
  it('renders Spanish navigation, placeholder and accessibility strings', () => {
    renderApp('/settings', 'es')

    const sidebar = within(screen.getByRole('complementary', { name: messages.es.sidebarLabel }))
    expect(sidebar.getByRole('link', { name: 'Nominaciones' })).toBeInTheDocument()
    expect(sidebar.getByRole('link', { name: 'Configuración' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1, name: 'Configuración' })).toBeInTheDocument()
    expect(screen.getByText(messages.es.placeholderDescription)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: messages.es.skipToMainContent })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: messages.es.openNavigation })).toBeInTheDocument()
    expect(screen.queryByText(messages.en.placeholderDescription)).not.toBeInTheDocument()
  })
})

describe('mobile navigation sheet', () => {
  it('opens from the menu button, navigates, closes and restores focus to the button', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const trigger = screen.getByRole('button', { name: messages.en.openNavigation })
    await user.click(trigger)

    const dialog = await screen.findByRole('dialog', { name: messages.en.appName })
    expect(within(dialog).getByRole('button', { name: messages.en.closeNavigation })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('link', { name: 'Settings' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('supports keyboard open, Escape dismissal and focus restoration', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const trigger = screen.getByRole('button', { name: messages.en.openNavigation })
    trigger.focus()
    await user.keyboard('{Enter}')

    const dialog = await screen.findByRole('dialog', { name: messages.en.appName })
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))

    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(screen.getByRole('heading', { level: 1, name: 'Nominations' })).toBeInTheDocument()
  })

  it('closes from the close button without changing the route', async () => {
    const user = userEvent.setup()
    renderApp('/settings')

    await user.click(screen.getByRole('button', { name: messages.en.openNavigation }))
    const dialog = await screen.findByRole('dialog', { name: messages.en.appName })
    await user.click(within(dialog).getByRole('button', { name: messages.en.closeNavigation }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })
})
