"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"

type Made = { email: string; link: string; expiresAt: string }

export default function PasswordResetLinkPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [email, setEmail] = useState("")
  const [making, setMaking] = useState(false)
  const [made, setMade] = useState<Made | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setMaking(true)
    setProblem(null)
    setMade(null)
    setCopied(false)
    try {
      const { link, expiresAt } = await apiClient.makePasswordResetLink(email)
      setMade({ email: email.trim().toLowerCase(), link, expiresAt })
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Please try again.")
    } finally {
      setMaking(false)
    }
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setProblem("The link couldn't be copied. Select it and copy it yourself.")
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Password reset links</h1>

      {!isAdmin ? (
        <p className="mt-6 text-lg text-muted-foreground">Only PIANOW admins can use this page.</p>
      ) : (
        <>
          <p className="mt-4 text-muted-foreground">
            For someone who can&apos;t get the reset email. Make a link for their account and send it to them by WhatsApp or SMS.
            It works once, for 24 hours, and cancels any earlier link.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            <Label htmlFor="reset-email">Their account email</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input id="reset-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} />
              <Button type="submit" disabled={making}>{making ? "Making link..." : "Make reset link"}</Button>
            </div>
          </form>

          {problem && <p role="alert" className="mt-4 text-destructive">{problem}</p>}

          {made && (
            <div className="mt-8 space-y-3 border-t-2 border-gold-400 pt-6">
              <p>
                Link for <strong>{made.email}</strong>, working until{" "}
                {new Date(made.expiresAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}:
              </p>
              <p className="break-all rounded-md bg-muted p-3 font-mono text-sm">{made.link}</p>
              <Button type="button" variant="outline" onClick={() => copy(made.link)}>
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
          )}
        </>
      )}

      <p className="mt-10">
        <Link href="/admin/applications" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">
          Teacher applications
        </Link>
      </p>
    </div>
  )
}
