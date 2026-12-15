import { describe, expect, it } from 'vitest'
import { messages, resolveLocale } from '@/i18n/messages'

describe('message resources', () => {
  it('keeps English and Spanish catalogs aligned and distinct', () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.es).sort())
    expect(messages.en.navNominations).not.toBe(messages.es.navNominations)
    expect(messages.en.openNavigation).not.toBe(messages.es.openNavigation)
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
