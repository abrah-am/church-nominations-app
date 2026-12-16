export const locales = ['en', 'es'] as const

export type Locale = (typeof locales)[number]

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}

// Fixed, untranslated option names: each language is listed in its own name.
export const localeNames: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
}

type MessageCatalog = {
  appName: string
  appTagline: string
  skipToMainContent: string
  homeLinkLabel: string
  sidebarLabel: string
  navigationLabel: string
  navigationGroupLabel: string
  navNominations: string
  navSettings: string
  openNavigation: string
  closeNavigation: string
  mainContentLabel: string
  languageLabel: string
  placeholderDescription: string
}

export type Messages = MessageCatalog

export const messages = {
  en: {
    appName: 'OneBody',
    appTagline: 'Administration',
    skipToMainContent: 'Skip to main content',
    homeLinkLabel: 'OneBody home',
    sidebarLabel: 'Application sidebar',
    navigationLabel: 'Application navigation',
    navigationGroupLabel: 'Application',
    navNominations: 'Nominations',
    navSettings: 'Settings',
    openNavigation: 'Open navigation',
    closeNavigation: 'Close navigation',
    mainContentLabel: 'Main content',
    languageLabel: 'Language',
    placeholderDescription:
      'This destination is a placeholder. Its workflow is not implemented yet.',
  },
  es: {
    appName: 'OneBody',
    appTagline: 'Administración',
    skipToMainContent: 'Saltar al contenido principal',
    homeLinkLabel: 'Inicio de OneBody',
    sidebarLabel: 'Barra lateral de la aplicación',
    navigationLabel: 'Navegación de la aplicación',
    navigationGroupLabel: 'Aplicación',
    navNominations: 'Nominaciones',
    navSettings: 'Configuración',
    openNavigation: 'Abrir navegación',
    closeNavigation: 'Cerrar navegación',
    mainContentLabel: 'Contenido principal',
    languageLabel: 'Idioma',
    placeholderDescription:
      'Este destino es un marcador de posición. Su flujo de trabajo aún no está implementado.',
  },
} as const satisfies Record<Locale, MessageCatalog>

export function resolveLocale(language: string | undefined): Locale {
  const normalized = language?.toLowerCase() ?? ''
  return normalized === 'es' || normalized.startsWith('es-') ? 'es' : 'en'
}

export function getMessages(locale: Locale): MessageCatalog {
  return messages[locale]
}
