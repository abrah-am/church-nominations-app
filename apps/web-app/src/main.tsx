import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import { resolveLocale } from '@/i18n/messages'
import '@/index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Missing root element')
}

const locale = resolveLocale(navigator.language)
document.documentElement.lang = locale

createRoot(rootElement).render(
  <StrictMode>
    <App locale={locale} />
  </StrictMode>,
)
