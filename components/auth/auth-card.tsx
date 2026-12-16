import Link from "next/link"
import type { ReactNode } from "react"

// The background and card the login pages use, without their animations
export function AuthCard({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-black px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:bg-white/20 hover:text-white"
          >
            ← Back to login
          </Link>
          <Link href="/" className="bg-gradient-to-r from-purple-300 to-indigo-200 bg-clip-text text-base font-extrabold tracking-wider text-transparent">
            PIANOW
          </Link>
        </div>
        <h1 className="text-3xl font-extrabold text-white">{title}</h1>
        <p className="mt-1 text-sm text-white/70">{intro}</p>
        {children}
      </div>
    </div>
  )
}

export const authInputClass =
  "w-full rounded-xl px-4 py-3 bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none focus:ring-2 focus:ring-purple-500"

export const authButtonClass =
  "w-full py-3 rounded-xl font-semibold bg-gold-400 text-purple-950 shadow-lg hover:bg-gold-300 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 disabled:opacity-50 disabled:cursor-not-allowed"
