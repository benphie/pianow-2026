"use client"

import Script from "next/script"
import { useEffect, useRef, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { toastOnNextPage } from "@/lib/next-page-toast"

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()

// The button is hidden until a client ID is set
export const googleSignInEnabled = Boolean(clientId)

interface GoogleIdentityServices {
  initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void
  renderButton(element: HTMLElement, options: Record<string, string | number>): void
}

export default function GoogleSignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const { googleLogin } = useAuth()
  const { toast } = useToast()
  const button = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  async function signIn({ credential }: { credential: string }) {
    const result = await googleLogin(credential)
    if (!result.success) {
      toast({ title: "Google sign-in failed", description: result.error, variant: "destructive" })
      return
    }
    if (result.linked) {
      toastOnNextPage({
        title: "Your account now uses Google",
        description: "To keep it safe, its old password and any other sign-ins have stopped working.",
      })
    }
    onSignedIn()
  }

  // Google keeps the first callback it is given, so that one always calls the latest function
  const latestSignIn = useRef(signIn)
  useEffect(() => {
    latestSignIn.current = signIn
  })

  function showButton() {
    const google = (window as unknown as { google?: { accounts: { id: GoogleIdentityServices } } }).google
    if (!google || !button.current) return
    google.accounts.id.initialize({ client_id: clientId!, callback: response => void latestSignIn.current(response) })
    google.accounts.id.renderButton(button.current, { theme: "outline", size: "large", text: "continue_with", width: 280 })
  }

  if (!googleSignInEnabled) return null

  return (
    <div className="mt-6 flex flex-col items-center gap-4">
      <p className="text-white/70">or</p>
      <Script src="https://accounts.google.com/gsi/client" onReady={showButton} onError={() => setFailed(true)} />
      <div ref={button} />
      {failed && <p role="alert" className="text-sm text-white/80">Google sign-in couldn&apos;t be loaded. Use your email and password.</p>}
    </div>
  )
}
