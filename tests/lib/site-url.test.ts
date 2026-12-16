import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { siteUrl } from '@/lib/site-url'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('the site address used in emailed links', () => {
  it("uses the live site's own address, whatever address the request claims", () => {
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'pianow-2026.vercel.app')
    expect(siteUrl(new NextRequest('http://evil.example/x'))).toBe('https://pianow-2026.vercel.app')
  })

  it("uses the request's address when running outside Vercel", () => {
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '')
    expect(siteUrl(new NextRequest('http://localhost/x'))).toBe('http://localhost')
  })
})
