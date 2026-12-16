import { isLocale, resolveLocale, type Locale } from '@/i18n/messages'

export const localeStorageKey = 'onebody.locale'

// Storage access can throw (disabled cookies, private mode, quota); the app must keep working.
export function readStoredLocale(): Locale | undefined {
  try {
    const value = window.localStorage.getItem(localeStorageKey)
    return isLocale(value) ? value : undefined
  } catch {
    return undefined
  }
}

export function writeStoredLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(localeStorageKey, locale)
  } catch {
    // Persistence is best-effort; the in-memory selection still applies.
  }
}

export function resolveInitialLocale(): Locale {
  return readStoredLocale() ?? resolveLocale(navigator.language)
}
