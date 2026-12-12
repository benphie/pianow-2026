'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { safeRedirect } from '@/lib/safe-redirect'

function Notice() {
  if (safeRedirect(useSearchParams().get('redirect')) === '/') return null
  return (
    <p className="bg-gold-100 px-4 py-3 text-center text-purple-950">
      That page is for members. Log in or sign up and we&apos;ll take you straight to it.
    </p>
  )
}

// Tells someone who followed a link to a locked page why they are here instead
export function LockedPageNotice() {
  return (
    <Suspense>
      <Notice />
    </Suspense>
  )
}
