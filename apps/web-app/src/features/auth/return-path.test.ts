import { describe, expect, it } from 'vitest'
import { safeReturnPath } from '@/features/auth/return-path'

describe('safeReturnPath', () => {
  it('returns known internal destinations', () => {
    expect(safeReturnPath({ from: '/settings' })).toBe('/settings')
    expect(safeReturnPath({ from: '/nominations' })).toBe('/nominations')
  })

  it.each([
    undefined,
    null,
    'settings',
    {},
    { from: 42 },
    { from: '' },
    { from: '/' },
    { from: '/login' },
    { from: '/unknown' },
    { from: '//evil.example/nominations' },
    { from: 'https://evil.example/nominations' },
    { from: '/nominations?next=https://evil.example' },
    { from: '/settings#x' },
    { from: '\\\\evil.example' },
  ])('falls back to /nominations for %j', (state) => {
    expect(safeReturnPath(state)).toBe('/nominations')
  })
})
