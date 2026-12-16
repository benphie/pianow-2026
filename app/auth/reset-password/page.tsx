"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AuthCard, authButtonClass, authInputClass } from "@/components/auth/auth-card"
import { apiClient } from "@/lib/api-client"

const EXPIRED = "This reset link has expired or was already used. Ask for a new one."

export default function ResetPasswordPage() {
  // Read after the page starts, like AuthLink, so the page needs no loading boundary
  const [token, setToken] = useState<string | null | undefined>(undefined)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token"))
  }, [])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (password !== confirm) {
      setProblem("The two passwords don't match.")
      return
    }
    setSaving(true)
    setProblem(null)
    try {
      await apiClient.resetPassword(token!, password)
      // Logins made before the reset no longer work, so this browser's one is cleared too
      apiClient.forgetLogin()
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {})
      window.location.assign("/auth/login?reset=done")
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Something went wrong. Please try again.")
      setSaving(false)
    }
  }

  const expired = token === null || problem === EXPIRED

  return (
    <AuthCard title="Choose a new password" intro="Use 8 characters or more. Once it's saved, you'll be signed out everywhere.">
      {expired ? (
        <div className="mt-6 space-y-4">
          <p role="alert" className="leading-relaxed text-white/90">{EXPIRED}</p>
          <Link href="/auth/forgot-password" className="inline-block underline text-white">Ask for a new link</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label htmlFor="password" className="sr-only">New password</label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            className={authInputClass}
            placeholder="New password (8 characters or more)"
          />
          <label htmlFor="confirm-password" className="sr-only">Type the new password again</label>
          <input
            id="confirm-password"
            type="password"
            required
            autoComplete="new-password"
            value={confirm}
            onChange={event => setConfirm(event.target.value)}
            className={authInputClass}
            placeholder="Type it again"
          />
          {problem && <p role="alert" className="text-sm leading-relaxed text-white/90">{problem}</p>}
          <button type="submit" disabled={saving || !token} className={authButtonClass}>
            {saving ? "Saving..." : "Save new password"}
          </button>
        </form>
      )}
    </AuthCard>
  )
}
