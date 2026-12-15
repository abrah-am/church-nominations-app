import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/app/routes'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import type { Locale } from '@/i18n/messages'

type AppProps = {
  locale: Locale
}

export default function App({ locale }: AppProps) {
  return (
    <LocaleProvider locale={locale}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </LocaleProvider>
  )
}
