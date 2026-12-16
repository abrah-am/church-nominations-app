import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { LocaleContext } from '@/i18n/locale-context'
import { resolveInitialLocale, writeStoredLocale } from '@/i18n/locale-storage'
import type { Locale } from '@/i18n/messages'

type LocaleProviderProps = {
  // Overrides storage/browser detection; intended for tests and embedding.
  initialLocale?: Locale
  children: ReactNode
}

export function LocaleProvider({ initialLocale, children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? resolveInitialLocale())

  // Layout effect so the document language matches before the first paint.
  useLayoutEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // Only explicit selections are persisted; detected fallbacks are not.
  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    writeStoredLocale(next)
  }, [])

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale])

  return <LocaleContext value={value}>{children}</LocaleContext>
}
