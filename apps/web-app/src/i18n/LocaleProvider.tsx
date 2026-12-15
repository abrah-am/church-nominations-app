import type { ReactNode } from 'react'
import { LocaleContext } from '@/i18n/locale-context'
import type { Locale } from '@/i18n/messages'

type LocaleProviderProps = {
  locale: Locale
  children: ReactNode
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}
