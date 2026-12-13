"use client"

import { useState } from "react"
import { AuthCard, authButtonClass, authInputClass } from "@/components/auth/auth-card"
import { apiClient } from "@/lib/api-client"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSending(true)
    setProblem(null)
    try {
      const { message } = await apiClient.forgotPassword(email)
      setSent(message)
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Something went wrong. Please try again.")
    } finally {
      setSending(false)
    }
  }

  return (
    <AuthCard title="Reset your password" intro="Type the email you use for Pianow and we'll send you a link to choose a new password.">
      {sent ? (
        <p role="status" className="mt-6 leading-relaxed text-white/90">{sent}</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label htmlFor="email" className="sr-only">Email address</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            className={authInputClass}
            placeholder="you@music.com"
          />
          {problem && <p role="alert" className="text-sm leading-relaxed text-white/90">{problem}</p>}
          <button type="submit" disabled={sending} className={authButtonClass}>
            {sending ? "Sending..." : "Email me a reset link"}
          </button>
        </form>
      )}
      <p className="mt-6 text-sm text-white/70">
        No access to that email? Call us on <a href="tel:0769397959" className="underline">0769397959</a> and we&apos;ll send you a link another way.
      </p>
    </AuthCard>
  )
}
