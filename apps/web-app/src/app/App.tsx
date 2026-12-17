import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/app/routes'
import { resolveApiConfig } from '@/features/auth/api-origin'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { createAuthSession } from '@/features/auth/auth-session'
import { LocaleProvider } from '@/i18n/LocaleProvider'

// The router stays mounted inside the providers so language changes never remount routes.
export default function App() {
  // In-memory only: reloading the page discards the session and requires signing in again.
  const [session] = useState(() =>
    createAuthSession({
      config: resolveApiConfig({
        development: import.meta.env.DEV,
        configuredOrigin: import.meta.env.VITE_API_ORIGIN,
      }),
    }),
  )

  return (
    <LocaleProvider>
      <AuthProvider session={session}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LocaleProvider>
  )
}
