'use client'

import { ComponentProps, useEffect, useState } from 'react'
import Link from 'next/link'
import { safeRedirect } from '@/lib/safe-redirect'

type AuthLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { to: 'login' | 'signup' }

// A link to the login or signup page that remembers which page the visitor was trying to open.
// Not useSearchParams: it replaces the link as the page starts up, and a tap at that moment is lost.
export function AuthLink({ to, ...props }: AuthLinkProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const destination = safeRedirect(new URLSearchParams(window.location.search).get('redirect'))
    if (destination !== '/') setQuery(`?redirect=${encodeURIComponent(destination)}`)
  }, [])

  return <Link href={`/auth/${to}${query}`} {...props} />
}
