import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/app/routes'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { localeStorageKey } from '@/i18n/locale-storage'
import { messages } from '@/i18n/messages'

function renderShell(path = '/settings') {
  return render(
    <LocaleProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </LocaleProvider>,
  )
}

function setBrowserLanguage(language: string) {
  Object.defineProperty(window.navigator, 'language', { value: language, configurable: true })
}

function languageSelect(label: string) {
  return screen.getByRole('combobox', { name: label })
}

function sidebar(label: string) {
  return within(screen.getByRole('complementary', { name: label }))
}

function expectSpanishShell() {
  expect(screen.getByRole('heading', { level: 1, name: 'Configuración' })).toBeInTheDocument()
  expect(sidebar(messages.es.sidebarLabel).getByRole('link', { name: 'Nominaciones' })).toBeInTheDocument()
  expect(screen.getByText(messages.es.placeholderDescription)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: messages.es.openNavigation })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: messages.es.skipToMainContent })).toBeInTheDocument()
  expect(languageSelect(messages.es.languageLabel)).toHaveValue('es')
  expect(document.documentElement.lang).toBe('es')
}

function expectEnglishShell() {
  expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  expect(sidebar(messages.en.sidebarLabel).getByRole('link', { name: 'Nominations' })).toBeInTheDocument()
  expect(screen.getByText(messages.en.placeholderDescription)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: messages.en.openNavigation })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: messages.en.skipToMainContent })).toBeInTheDocument()
  expect(languageSelect(messages.en.languageLabel)).toHaveValue('en')
  expect(document.documentElement.lang).toBe('en')
}

describe('application language selector', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.lang = ''
    setBrowserLanguage('en-US')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('offers English and Español as fixed options with the current locale selected', () => {
    renderShell()

    const select = languageSelect(messages.en.languageLabel)
    const options = within(select).getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(['English', 'Español'])
    expect(within(select).getByRole('option', { name: 'English' })).toHaveProperty('selected', true)
  })

  it('switches to Spanish immediately while keeping the current route mounted', async () => {
    const user = userEvent.setup()
    renderShell('/settings')
    const headingBefore = screen.getByRole('heading', { level: 1, name: 'Settings' })

    await user.selectOptions(languageSelect(messages.en.languageLabel), 'es')

    expectSpanishShell()
    expect(screen.getByRole('heading', { level: 1 })).toBe(headingBefore)
    expect(screen.queryByText(messages.en.placeholderDescription)).not.toBeInTheDocument()
  })

  it('switches back to English from a restored Spanish session', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(localeStorageKey, 'es')
    renderShell('/settings')
    expectSpanishShell()

    await user.selectOptions(languageSelect(messages.es.languageLabel), 'en')

    expectEnglishShell()
    expect(window.localStorage.getItem(localeStorageKey)).toBe('en')
  })

  it('persists only explicit selections', async () => {
    const user = userEvent.setup()
    renderShell()
    expect(window.localStorage.getItem(localeStorageKey)).toBeNull()

    await user.selectOptions(languageSelect(messages.en.languageLabel), 'es')

    expect(window.localStorage.getItem(localeStorageKey)).toBe('es')
    expect(window.localStorage.length).toBe(1)
  })

  it('sets the document language from the first render', () => {
    setBrowserLanguage('es-MX')
    renderShell()

    expect(document.documentElement.lang).toBe('es')
  })

  it.each([
    ['es-MX', 'es'],
    ['fr-FR', 'en'],
  ])('ignores invalid stored values and uses the browser language %s', (language, expected) => {
    window.localStorage.setItem(localeStorageKey, 'fr')
    setBrowserLanguage(language)

    renderShell()

    expect(document.documentElement.lang).toBe(expected)
    if (expected === 'es') {
      expectSpanishShell()
    } else {
      expectEnglishShell()
    }
  })

  it('falls back to the browser language when storage cannot be read', () => {
    setBrowserLanguage('es')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage disabled', 'SecurityError')
    })

    renderShell()

    expectSpanishShell()
  })

  it('still switches languages when storage cannot be written', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })
    renderShell()

    await user.selectOptions(languageSelect(messages.en.languageLabel), 'es')

    expectSpanishShell()
  })
})
