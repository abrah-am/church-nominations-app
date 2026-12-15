import { createContext, useContext } from 'react'
import { getMessages, type Locale, type Messages } from '@/i18n/messages'

export const LocaleContext = createContext<Locale>('en')

export function useLocale(): Locale {
  return useContext(LocaleContext)
}

export function useMessages(): Messages {
  return getMessages(useLocale())
}
