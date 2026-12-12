import { NextRequest, NextResponse } from 'next/server'
import { generateToken } from '@/lib/auth-utils'
import { verifyGoogleCredential } from '@/lib/google-auth'
import { setSessionCookie } from '@/lib/session'
import { createGoogleUser, getUserByEmail, getUserByGoogleId, linkGoogleAccount } from '@/lib/supabase-db'
import { googleSignInInput, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()
    if (!clientId) {
      return NextResponse.json({ error: "Google sign-in isn't available yet" }, { status: 503 })
    }

    const parsed = await parseBody(request, googleSignInInput)
    if (parsed.response) return parsed.response

    const identity = await verifyGoogleCredential(parsed.data.credential, clientId)
    if (!identity) {
      return NextResponse.json({ error: 'Google could not confirm who you are. Please try again.' }, { status: 401 })
    }

    let user = await getUserByGoogleId(identity.googleId)
    let linked = false

    if (!user) {
      const existing = await getUserByEmail(identity.email)
      if (existing) {
        user = identity.ownsEmail ? await linkGoogleAccount(existing.id, identity.googleId) : null
        linked = true
        if (!user) {
          return NextResponse.json(
            { error: "An account with this email already exists and can't be opened with this Google account. Sign in with your password." },
            { status: 409 }
          )
        }
      } else {
        user = await createGoogleUser(identity)
      }
    }

    const token = generateToken({ userId: user.id, email: user.email })
    return setSessionCookie(request, NextResponse.json({ user, token, linked }), token)
  } catch (error) {
    console.error('Google sign-in error:', error)
    return NextResponse.json({ error: 'Something went wrong while signing in with Google. Please try again.' }, { status: 500 })
  }
}
