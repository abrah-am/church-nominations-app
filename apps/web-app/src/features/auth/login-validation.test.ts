import { describe, expect, it } from 'vitest'
import { firstInvalidField, isValidEmail, validateLoginForm } from '@/features/auth/login-validation'

describe('login form validation', () => {
  it('requires both fields and reports email before password', () => {
    const errors = validateLoginForm({ email: '', password: '' })

    expect(errors).toEqual({ email: 'loginEmailRequired', password: 'loginPasswordRequired' })
    expect(firstInvalidField(errors)).toBe('email')
  })

  it('treats whitespace-only email as missing', () => {
    expect(validateLoginForm({ email: '   ', password: 'x' })).toEqual({ email: 'loginEmailRequired' })
  })

  it.each(['user', 'user@', '@example.com', 'user @example.com', 'user@exa mple.com', 'user@@example.com'])(
    'rejects malformed email %j',
    (email) => {
      expect(validateLoginForm({ email, password: 'x' })).toEqual({ email: 'loginEmailInvalid' })
    },
  )

  it.each(['user@example.com', 'first.last+tag@sub.example.org', '  padded@example.com  '])(
    'accepts well-formed email %j',
    (email) => {
      expect(isValidEmail(email)).toBe(true)
      expect(validateLoginForm({ email, password: 'x' })).toEqual({})
    },
  )

  it('does not impose registration password rules on sign-in', () => {
    expect(validateLoginForm({ email: 'user@example.com', password: 'a' })).toEqual({})
    expect(validateLoginForm({ email: 'user@example.com', password: ' ' })).toEqual({})
  })

  it('reports password as the first invalid field when only it is missing', () => {
    const errors = validateLoginForm({ email: 'user@example.com', password: '' })

    expect(errors).toEqual({ password: 'loginPasswordRequired' })
    expect(firstInvalidField(errors)).toBe('password')
  })
})
