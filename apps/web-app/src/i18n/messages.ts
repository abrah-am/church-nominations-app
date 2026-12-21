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
  loginTitle: string
  loginDescription: string
  loginEmailLabel: string
  loginPasswordLabel: string
  loginSubmit: string
  loginEmailRequired: string
  loginEmailInvalid: string
  loginPasswordRequired: string
  loginPending: string
  loginErrorInvalidCredentials: string
  loginErrorForbidden: string
  loginErrorUnavailable: string
  loginErrorUnexpected: string
  loginErrorNotConfigured: string
  accountLabel: string
  signOut: string
  churchLabel: string
  noChurchLabel: string
  noChurchTitle: string
  noChurchDescription: string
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
    loginTitle: 'Sign in',
    loginDescription: 'Enter your email and password to continue to OneBody.',
    loginEmailLabel: 'Email',
    loginPasswordLabel: 'Password',
    loginSubmit: 'Sign in',
    loginEmailRequired: 'Enter your email.',
    loginEmailInvalid: 'Enter a valid email address, such as name@example.com.',
    loginPasswordRequired: 'Enter your password.',
    loginPending: 'Signing in…',
    loginErrorInvalidCredentials: 'The email or password is incorrect. Check them and try again.',
    loginErrorForbidden: 'This account is not allowed to sign in.',
    loginErrorUnavailable:
      'Sign-in is unavailable. Check that the local API is running and try again.',
    loginErrorUnexpected: 'Something went wrong while signing in. Try again.',
    loginErrorNotConfigured:
      'Sign-in is not available in this build. It is only supported for local development.',
    accountLabel: 'Signed-in account',
    signOut: 'Sign out',
    churchLabel: 'Church',
    noChurchLabel: 'No church assigned',
    noChurchTitle: 'No church assigned',
    noChurchDescription:
      'Your account is not linked to a church, so Nominations is not available. You can still open Settings or sign out.',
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
    loginTitle: 'Iniciar sesión',
    loginDescription: 'Ingresa tu correo electrónico y tu contraseña para continuar a OneBody.',
    loginEmailLabel: 'Correo electrónico',
    loginPasswordLabel: 'Contraseña',
    loginSubmit: 'Iniciar sesión',
    loginEmailRequired: 'Ingresa tu correo electrónico.',
    loginEmailInvalid:
      'Ingresa una dirección de correo electrónico válida, como nombre@ejemplo.com.',
    loginPasswordRequired: 'Ingresa tu contraseña.',
    loginPending: 'Iniciando sesión…',
    loginErrorInvalidCredentials:
      'El correo electrónico o la contraseña son incorrectos. Revísalos e inténtalo de nuevo.',
    loginErrorForbidden: 'Esta cuenta no tiene permiso para iniciar sesión.',
    loginErrorUnavailable:
      'El inicio de sesión no está disponible. Comprueba que la API local esté en ejecución e inténtalo de nuevo.',
    loginErrorUnexpected: 'Algo salió mal al iniciar sesión. Inténtalo de nuevo.',
    loginErrorNotConfigured:
      'El inicio de sesión no está disponible en esta compilación. Solo se admite para desarrollo local.',
    accountLabel: 'Cuenta con sesión iniciada',
    signOut: 'Cerrar sesión',
    churchLabel: 'Iglesia',
    noChurchLabel: 'Sin iglesia asignada',
    noChurchTitle: 'Sin iglesia asignada',
    noChurchDescription:
      'Tu cuenta no está vinculada a una iglesia, por lo que Nominaciones no está disponible. Aún puedes abrir Configuración o cerrar sesión.',
  },
} as const satisfies Record<Locale, MessageCatalog>

export function resolveLocale(language: string | undefined): Locale {
  const normalized = language?.toLowerCase() ?? ''
  return normalized === 'es' || normalized.startsWith('es-') ? 'es' : 'en'
}

export function getMessages(locale: Locale): MessageCatalog {
  return messages[locale]
}
