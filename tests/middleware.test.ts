import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { unstable_doesMiddlewareMatch as doesMiddlewareMatch } from 'next/experimental/testing/server'
import { generateToken } from '@/lib/auth-utils'
import { config, middleware } from '@/middleware'

const token = generateToken({ userId: 'user-1', email: 'ada@test.dev' })

function visit(path: string, { cookie, bearer }: { cookie?: string; bearer?: string } = {}) {
  const headers = new Headers()
  if (cookie) headers.set('cookie', `pianow_session=${cookie}`)
  if (bearer) headers.set('authorization', `Bearer ${bearer}`)
  return middleware(new NextRequest(`http://localhost${path}`, { headers }))
}

const letThrough = (response: Response) => response.headers.get('x-middleware-next') === '1'

describe('a signed-out visitor', () => {
  it('sees the landing page at the site address', () => {
    expect(visit('/').headers.get('x-middleware-rewrite')).toBe('http://localhost/welcome')
  })

  it.each(['/lessons', '/teachers', '/careers', '/blog/some-post', '/live', '/account/notifications', '/no-such-page'])(
    'is sent from %s to the landing page, which remembers where they were going',
    path => {
      const response = visit(path)

      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toBe(`http://localhost/?redirect=${encodeURIComponent(path)}`)
    }
  )

  it('keeps the search part of the page they wanted', () => {
    const location = new URL(visit('/lessons?level=Beginner').headers.get('location')!)

    expect(location.searchParams.get('redirect')).toBe('/lessons?level=Beginner')
  })

  it.each(['/auth/login', '/auth/signup', '/api/auth/login', '/api/auth/signup', '/welcome'])('can open %s', path => {
    expect(letThrough(visit(path))).toBe(true)
  })

  it.each(['/api/lessons', '/api/teachers', '/api/practice'])('gets no data from %s', path => {
    expect(visit(path).status).toBe(401)
  })

  it('is not let in by a forged or expired session', () => {
    expect(visit('/lessons', { cookie: 'not-a-real-token' }).status).toBe(307)
    expect(visit('/api/lessons', { bearer: 'not-a-real-token' }).status).toBe(401)
  })
})

describe('a member', () => {
  it.each(['/', '/lessons', '/teachers', '/api/lessons'])('can open %s', path => {
    expect(letThrough(visit(path, { cookie: token }))).toBe(true)
  })

  it('can use the API with a token instead of a cookie', () => {
    expect(letThrough(visit('/api/lessons', { bearer: token }))).toBe(true)
  })

  it('goes straight in from the login page', () => {
    const response = visit('/auth/login?redirect=%2Fteachers', { cookie: token })

    expect(response.headers.get('location')).toBe('http://localhost/teachers')
  })

  it('cannot be sent to another site from the login page', () => {
    const response = visit('/auth/login?redirect=%2F%2Fevil.example', { cookie: token })

    expect(response.headers.get('location')).toBe('http://localhost/')
  })

  it('can open a password reset link, which may be for another account', () => {
    expect(letThrough(visit('/auth/reset-password?token=abc', { cookie: token }))).toBe(true)
  })

  it('is sent home from the landing page address', () => {
    expect(visit('/welcome', { cookie: token }).headers.get('location')).toBe('http://localhost/')
  })
})

describe('which addresses are checked', () => {
  const checked = (url: string) => doesMiddlewareMatch({ config, nextConfig: {}, url })

  it.each(['/', '/lessons', '/api/lessons', '/24.mp3'])('checks %s', url => {
    expect(checked(url)).toBe(true)
  })

  it.each(['/pianow-logo.png', '/home/piano-practice-room.jpg', '/_next/static/chunks/main.js'])('skips %s', url => {
    expect(checked(url)).toBe(false)
  })
})
