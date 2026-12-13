import { NextRequest, NextResponse } from 'next/server'
import { isEmailConfigured, sendPasswordResetEmail } from '@/lib/email'
import { countRecentSelfResets, createResetToken } from '@/lib/password-reset'
import { siteUrl } from '@/lib/site-url'
import { getUserByEmail } from '@/lib/supabase-db'
import { forgotPasswordInput, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const MAX_EMAILS_PER_HOUR = 3

// Every request gets this answer, so the form can't be used to find out who has an account
const SENT = { message: "If an account uses that email, we've sent a link to reset its password. Check your inbox and spam folder." }

export async function POST(request: NextRequest) {
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "Email password reset isn't available yet. Call us on 0769397959 to get back into your account." },
      { status: 503 }
    )
  }

  const parsed = await parseBody(request, forgotPasswordInput)
  if (parsed.response) return parsed.response

  try {
    const user = await getUserByEmail(parsed.data.email)
    if (!user) return NextResponse.json(SENT)

    // Stops the form being used to flood someone's inbox
    if ((await countRecentSelfResets(user.id)) >= MAX_EMAILS_PER_HOUR) return NextResponse.json(SENT)

    const token = await createResetToken(user.id, false)
    const link = `${siteUrl(request)}/auth/reset-password?token=${token}`

    try {
      await sendPasswordResetEmail(user.email, user.name, link)
    } catch (error) {
      // Saying so would reveal that the account exists; the log shows what to fix
      console.error('Password reset email could not be sent:', error)
    }

    return NextResponse.json(SENT)
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
