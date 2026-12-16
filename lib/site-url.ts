import { NextRequest } from 'next/server'

// The address to put in links that leave the site, such as emailed reset links.
// On Vercel this is the live site's own address, never the address a request claims to be for,
// so a forged request can't make an email point somewhere else.
export function siteUrl(request: NextRequest): string {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) return `https://${production.replace(/\/+$/, '')}`
  return request.nextUrl.origin
}
