import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/features/auth/auth-context'
import type { SignInFailure } from '@/features/auth/auth-session'
import { safeReturnPath } from '@/features/auth/return-path'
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

const failureMessageKeys = {
  invalidCredentials: 'loginErrorInvalidCredentials',
  forbidden: 'loginErrorForbidden',
  unavailable: 'loginErrorUnavailable',
  unexpected: 'loginErrorUnexpected',
  notConfigured: 'loginErrorNotConfigured',
} as const satisfies Record<SignInFailure, string>

export function LoginPage() {
  const copy = useMessages()
  const { status, signIn } = useAuth()
  const location = useLocation()
  const titleId = useId()
  const emailId = useId()
  const passwordId = useId()
  // The password lives only in this component's state until submitted; it is cleared after every attempt.
  const [values, setValues] = useState<LoginFormValues>(emptyValues)
  const [errors, setErrors] = useState<LoginFormErrors>({})
  const [failure, setFailure] = useState<SignInFailure | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const fieldRefs = useRef<Record<LoginFieldName, HTMLInputElement | null>>({
    email: null,
    password: null,
  })

  function handleChange(field: LoginFieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value
      setValues((current) => ({ ...current, [field]: next }))
      setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
      setFailure(null)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) {
      return
    }
    const nextErrors = validateLoginForm(values)
    setErrors(nextErrors)

    const invalidField = firstInvalidField(nextErrors)
    if (invalidField) {
      setFailure(null)
      fieldRefs.current[invalidField]?.focus()
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setFailure(null)
    try {
      const result = await signIn(values)
      if (result.status !== 'ignored') {
        setValues((current) => ({ ...current, password: '' }))
      }
      if (result.status === 'failed') {
        setFailure(result.error)
        fieldRefs.current.password?.focus()
      }
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  if (status === 'authenticated') {
    return <Navigate to={safeReturnPath(location.state)} replace />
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

          <form noValidate onSubmit={(event) => void handleSubmit(event)} className="grid gap-5">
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
                readOnly={submitting}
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
                readOnly={submitting}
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

            <Button
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              className="h-11 w-full text-sm font-semibold"
            >
              {copy.loginSubmit}
            </Button>

            <p
              role="status"
              aria-live="polite"
              className={
                submitting
                  ? 'm-0 rounded-lg border border-border bg-muted px-3 py-2.5 text-[13px] leading-relaxed text-foreground'
                  : 'sr-only m-0'
              }
            >
              {submitting ? copy.loginPending : null}
            </p>
            {failure && (
              <p
                role="alert"
                className="m-0 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2.5 text-[13px] leading-relaxed text-destructive"
              >
                {copy[failureMessageKeys[failure]]}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  )
}
