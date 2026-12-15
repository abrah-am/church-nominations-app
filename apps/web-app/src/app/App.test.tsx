import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/app/App'
import { messages, resolveLocale } from '@/i18n/messages'

describe('welcome page', () => {
  it('renders OneBody and the English welcome message', () => {
    render(<App locale="en" />)

    expect(screen.getByRole('heading', { name: messages.en.appName })).toHaveTextContent('OneBody')
    expect(screen.getByText(messages.en.welcome)).toBeInTheDocument()
    expect(screen.queryByText(messages.es.welcome)).not.toBeInTheDocument()
  })

  it('renders OneBody and the Spanish welcome message', () => {
    render(<App locale="es" />)

    expect(screen.getByRole('heading', { name: messages.es.appName })).toHaveTextContent('OneBody')
    expect(screen.getByText(messages.es.welcome)).toBeInTheDocument()
    expect(screen.queryByText(messages.en.welcome)).not.toBeInTheDocument()
  })
})

describe('message resources', () => {
  it('keeps English and Spanish catalogs aligned and distinct', () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.es).sort())
    expect(messages.en.welcome).not.toBe(messages.es.welcome)
    expect(messages.en.appName).toBe('OneBody')
    expect(messages.es.appName).toBe('OneBody')
  })

  it('resolves Spanish language tags and falls back to English', () => {
    expect(resolveLocale(undefined)).toBe('en')
    expect(resolveLocale('en-US')).toBe('en')
    expect(resolveLocale('fr')).toBe('en')
    expect(resolveLocale('es')).toBe('es')
    expect(resolveLocale('ES-MX')).toBe('es')
  })
})
