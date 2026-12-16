import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/app/routes'
import { LocaleProvider } from '@/i18n/LocaleProvider'

// The router stays mounted inside the provider so language changes never remount routes.
export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </LocaleProvider>
  )
}
