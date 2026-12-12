'use client'

import Link from 'next/link'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'
import AuthGuard from './auth-guard'
import Header from './header'
import Footer from './footer'

interface ConditionalLayoutProps {
  children: React.ReactNode
}

// Pages that need the member's details before they can be shown
const ACCOUNT_PREFIXES = [
  '/account',
  '/admin',
  '/checkout',
  '/lessons/tracker',
]

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  // The landing page and the members' home page share the address "/", so the address can't tell them apart
  const section = useSelectedLayoutSegment()

  if (section === 'welcome') return <>{children}</>

  if (section === 'auth') {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-purple-100 bg-white px-4 py-2 sm:px-6">
          <Link href="/" className="inline-block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-600">
            <img src="/landing/pianow-logo.png" alt="PIANOW home" width={153} height={48} className="h-12 w-auto" />
          </Link>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    )
  }

  const needsAccount = ACCOUNT_PREFIXES.some(prefix => pathname?.startsWith(prefix))

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{needsAccount ? <AuthGuard>{children}</AuthGuard> : children}</main>
      <Footer />
    </div>
  )
}
