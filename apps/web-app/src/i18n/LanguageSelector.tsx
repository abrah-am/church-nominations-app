import { ChevronDown, Languages } from 'lucide-react'
import { useId, type ChangeEvent } from 'react'
import { useLocale, useMessages, useSetLocale } from '@/i18n/locale-context'
import { isLocale, localeNames, locales } from '@/i18n/messages'

export function LanguageSelector() {
  const copy = useMessages()
  const locale = useLocale()
  const setLocale = useSetLocale()
  const selectId = useId()

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value
    if (isLocale(next)) {
      setLocale(next)
    }
  }

  return (
    <div className="relative flex shrink-0 items-center">
      <label htmlFor={selectId} className="sr-only">
        {copy.languageLabel}
      </label>
      <Languages
        aria-hidden="true"
        focusable="false"
        strokeWidth={1.7}
        className="pointer-events-none absolute left-2.5 hidden size-4 text-muted-foreground sm:block"
      />
      <select
        id={selectId}
        value={locale}
        onChange={handleChange}
        className="min-h-11 appearance-none rounded-[7px] border border-border bg-card py-2 pr-6 pl-2 text-[11px] font-semibold text-foreground outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:pr-7 sm:pl-8"
      >
        {locales.map((option) => (
          <option key={option} value={option} lang={option}>
            {localeNames[option]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        focusable="false"
        strokeWidth={1.7}
        className="pointer-events-none absolute right-1.5 size-3.5 text-muted-foreground sm:right-2"
      />
    </div>
  )
}
