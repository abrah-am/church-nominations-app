import { getMessages, type Locale } from '@/i18n/messages'

type AppProps = {
  locale: Locale
}

export default function App({ locale }: AppProps) {
  const copy = getMessages(locale)

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-3 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">{copy.appName}</h1>
      <p className="text-base text-muted-foreground">{copy.welcome}</p>
    </main>
  )
}
