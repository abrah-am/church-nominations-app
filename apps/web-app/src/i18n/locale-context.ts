import { createContext, useContext } from 'react'
import { getMessages, type Locale, type Messages } from '@/i18n/messages'

export type LocaleContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const LocaleContext = createContext<LocaleContextValue>({
  locale: 'en',
  setLocale: () => {},
})

export function useLocale(): Locale {
  return useContext(LocaleContext).locale
}

export function useSetLocale(): (locale: Locale) => void {
  return useContext(LocaleContext).setLocale
}

export function useMessages(): Messages {
  return getMessages(useLocale())
}
