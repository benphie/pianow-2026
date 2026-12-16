import { describe, expect, it } from 'vitest'
import { safeRedirect } from '@/lib/safe-redirect'

describe('where a visitor goes after logging in', () => {
  it.each(['/teachers/apply', '/lessons?level=Beginner', '/'])('keeps a page on this site: %s', path => {
    expect(safeRedirect(path)).toBe(path)
  })

  it.each([
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    'https://evil.example',
    'javascript:alert(1)',
    'shop',
    '',
    null,
    undefined,
  ])('falls back to the home page for %s', value => {
    expect(safeRedirect(value)).toBe('/')
  })

  it('never sends someone back to the login or signup page', () => {
    expect(safeRedirect('/auth/login?redirect=/teachers')).toBe('/')
  })
})
