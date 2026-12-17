import { describe, expect, it } from 'vitest'
import { defaultApiOrigin, isAllowedApiOrigin, resolveApiConfig } from '@/features/auth/api-origin'

describe('API origin configuration', () => {
  it('defaults to the local API in development', () => {
    expect(resolveApiConfig({ development: true, configuredOrigin: undefined })).toEqual({
      enabled: true,
      origin: defaultApiOrigin,
    })
    expect(defaultApiOrigin).toBe('http://localhost:8080')
  })

  it('accepts explicit loopback HTTP origins', () => {
    for (const origin of ['http://localhost:9000', 'http://127.0.0.1:8080', 'http://[::1]:8080']) {
      expect(resolveApiConfig({ development: true, configuredOrigin: origin })).toEqual({
        enabled: true,
        origin,
      })
    }
  })

  it('never enables credential transmission in production builds', () => {
    expect(resolveApiConfig({ development: false, configuredOrigin: undefined })).toEqual({ enabled: false })
    expect(resolveApiConfig({ development: false, configuredOrigin: 'http://localhost:8080' })).toEqual({
      enabled: false,
    })
  })

  it.each([
    '',
    ' ',
    'localhost:8080',
    'https://localhost:8080',
    'http://example.com',
    'http://localhost.example.com',
    'http://localhost@evil.example',
    'http://user:pass@localhost:8080',
    'http://localhost:8080/',
    'http://localhost:8080/api',
    'http://localhost:8080?x=1',
    'http://localhost:8080#x',
    'http://192.168.1.10:8080',
    'http://0.0.0.0:8080',
    'ftp://localhost',
    '//localhost:8080',
  ])('rejects %j and fails closed', (configuredOrigin) => {
    expect(isAllowedApiOrigin(configuredOrigin)).toBe(false)
    expect(resolveApiConfig({ development: true, configuredOrigin })).toEqual({ enabled: false })
  })
})
