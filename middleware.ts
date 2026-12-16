import { NextRequest, NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken } from '@/lib/auth-utils'
import { safeRedirect } from '@/lib/safe-redirect'

// Everything is for members, except the landing page and the pages that let someone become one.
// Checking here means a locked page is never sent to a signed-out visitor.
export const config = {
  runtime: 'nodejs',
  // Images and build files are skipped; other files, such as audio and video, are not
  matcher: ['/((?!_next/|.*\\.(?:avif|gif|ico|jpe?g|png|svg|webp)$).*)'],
}

const LANDING_PAGE = '/welcome'

export function middleware(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl

  // Logging in and signing up have to work for everyone
  if (pathname.startsWith('/api/auth/')) return NextResponse.next()

  // A reset link must open even in a browser that's logged in, perhaps as someone else
  if (pathname === '/auth/reset-password') return NextResponse.next()

  const token = getTokenFromRequest(request.headers)
  const isMember = token !== null && verifyToken(token) !== null

  if (isMember) {
    return pathname.startsWith('/auth/') || pathname === LANDING_PAGE
      ? NextResponse.redirect(new URL(safeRedirect(searchParams.get('redirect')), request.url))
      : NextResponse.next()
  }

  if (pathname.startsWith('/auth/') || pathname === LANDING_PAGE) return NextResponse.next()
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (pathname === '/') return NextResponse.rewrite(new URL(LANDING_PAGE, request.url))

  const landing = new URL('/', request.url)
  landing.searchParams.set('redirect', pathname + search)
  return NextResponse.redirect(landing)
}
