'use client'

import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'

// Waits for the member's details before showing pages that need them.
// Signed-out visitors never get this far: middleware.ts sends them to the landing page.
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isAuthenticated) return <>{children}</>

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 text-center">
      {isLoading ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Loading your account
        </p>
      ) : (
        <div>
          <h1 className="text-3xl font-semibold">Your account couldn&apos;t be loaded</h1>
          <p className="mt-3 text-muted-foreground">Check your connection, then try again.</p>
          <Button className="mt-6" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  )
}
