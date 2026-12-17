import type { Messages } from '@/i18n/messages'

export type LoginFormValues = {
  email: string
  password: string
}

export type LoginFieldName = keyof LoginFormValues

// Errors are message keys so they can be re-rendered in any locale without re-validating.
export type LoginErrorKey = Extract<
  keyof Messages,
  'loginEmailRequired' | 'loginEmailInvalid' | 'loginPasswordRequired'
>

export type LoginFormErrors = Partial<Record<LoginFieldName, LoginErrorKey>>

// WHATWG "valid email address" pattern, the same shape browsers use for type="email".
const emailPattern =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

export function isValidEmail(value: string): boolean {
  return emailPattern.test(value.trim())
}

// Sign-in only checks presence and email shape; registration password rules do not apply here.
export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {}

  if (values.email.trim() === '') {
    errors.email = 'loginEmailRequired'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'loginEmailInvalid'
  }

  if (values.password === '') {
    errors.password = 'loginPasswordRequired'
  }

  return errors
}

export const loginFieldOrder: readonly LoginFieldName[] = ['email', 'password']

export function firstInvalidField(errors: LoginFormErrors): LoginFieldName | undefined {
  return loginFieldOrder.find((field) => errors[field] !== undefined)
}
