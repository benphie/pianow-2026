// The login cookie, which lets the server decide what to show before sending a page

import type { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from './auth-utils'

const SEVEN_DAYS = 60 * 60 * 24 * 7 // Same as the token inside it

export function setSessionCookie(request: NextRequest, response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    path: '/',
    maxAge: SEVEN_DAYS,
  })
  return response
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
  return response
}
