import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  firstInvalidField,
  validateLoginForm,
  type LoginFieldName,
  type LoginFormErrors,
  type LoginFormValues,
} from '@/features/auth/login-validation'
import { LanguageSelector } from '@/i18n/LanguageSelector'
import { useMessages } from '@/i18n/locale-context'

const emptyValues: LoginFormValues = { email: '', password: '' }

export function LoginPage() {
  const copy = useMessages()
  const titleId = useId()
  const emailId = useId()
  const passwordId = useId()
  // Credentials live only in this component's state; they are never sent, stored or logged.
  const [values, setValues] = useState<LoginFormValues>(emptyValues)
  const [errors, setErrors] = useState<LoginFormErrors>({})
  const [notConnected, setNotConnected] = useState(false)
  const fieldRefs = useRef<Record<LoginFieldName, HTMLInputElement | null>>({
    email: null,
    password: null,
  })

  function handleChange(field: LoginFieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value
      setValues((current) => ({ ...current, [field]: next }))
      setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
      setNotConnected(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateLoginForm(values)
    setErrors(nextErrors)

    const invalidField = firstInvalidField(nextErrors)
    if (invalidField) {
      setNotConnected(false)
      fieldRefs.current[invalidField]?.focus()
      return
    }

    setNotConnected(true)
  }

  const emailErrorId = `${emailId}-error`
  const passwordErrorId = `${passwordId}-error`

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex min-h-15 items-center justify-between gap-2.5 px-4 py-2 sm:px-6">
        <p className="m-0 text-base leading-tight font-bold whitespace-nowrap text-foreground">
          {copy.appName}
        </p>
        <LanguageSelector />
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        aria-label={copy.mainContentLabel}
        className="flex flex-1 items-start justify-center px-4 pt-6 pb-12 sm:items-center sm:px-6 sm:pt-4"
      >
        <section
          aria-labelledby={titleId}
          className="w-full max-w-[400px] rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8"
        >
          <h1
            id={titleId}
            className="m-0 text-[23px] leading-tight font-bold tracking-[-0.025em] text-foreground lg:text-[25px]"
          >
            {copy.loginTitle}
          </h1>
          <p className="mt-2 mb-6 text-[13px] leading-relaxed text-muted-foreground">
            {copy.loginDescription}
          </p>

          <form noValidate onSubmit={handleSubmit} className="grid gap-5">
            <div className="grid gap-1.5">
              <Label htmlFor={emailId}>{copy.loginEmailLabel}</Label>
              <Input
                ref={(element) => {
                  fieldRefs.current.email = element
                }}
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={values.email}
                onChange={handleChange('email')}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? emailErrorId : undefined}
                className="h-11"
              />
              {errors.email && (
                <p id={emailErrorId} className="m-0 text-[13px] leading-snug text-destructive">
                  {copy[errors.email]}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor={passwordId}>{copy.loginPasswordLabel}</Label>
              <Input
                ref={(element) => {
                  fieldRefs.current.password = element
                }}
                id={passwordId}
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={values.password}
                onChange={handleChange('password')}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? passwordErrorId : undefined}
                className="h-11"
              />
              {errors.password && (
                <p id={passwordErrorId} className="m-0 text-[13px] leading-snug text-destructive">
                  {copy[errors.password]}
                </p>
              )}
            </div>

            <Button type="submit" className="h-11 w-full text-sm font-semibold">
              {copy.loginSubmit}
            </Button>

            <p
              role="status"
              aria-live="polite"
              className={
                notConnected
                  ? 'm-0 rounded-lg border border-border bg-muted px-3 py-2.5 text-[13px] leading-relaxed text-foreground'
                  : 'sr-only m-0'
              }
            >
              {notConnected ? copy.loginNotConnected : null}
            </p>
          </form>
        </section>
      </main>
    </div>
  )
}
