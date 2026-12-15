export const locales = ['en', 'es'] as const

export type Locale = (typeof locales)[number]

type MessageCatalog = {
  appName: string
  welcome: string
}

export const messages = {
  en: {
    appName: 'OneBody',
    welcome: 'Welcome to OneBody.',
  },
  es: {
    appName: 'OneBody',
    welcome: 'Te damos la bienvenida a OneBody.',
  },
} as const satisfies Record<Locale, MessageCatalog>

export function resolveLocale(language: string | undefined): Locale {
  const normalized = language?.toLowerCase() ?? ''
  return normalized === 'es' || normalized.startsWith('es-') ? 'es' : 'en'
}

export function getMessages(locale: Locale): MessageCatalog {
  return messages[locale]
}
