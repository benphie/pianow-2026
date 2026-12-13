import { after, NextRequest, NextResponse } from 'next/server'
import { isEmailConfigured, sendPasswordResetEmail } from '@/lib/email'
import { countRecentSelfResets, countSelfResetsToday, createResetToken } from '@/lib/password-reset'
import { siteUrl } from '@/lib/site-url'
import { getUserByEmail } from '@/lib/supabase-db'
import { forgotPasswordInput, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const MAX_EMAILS_PER_ACCOUNT_PER_HOUR = 3
// A Gmail account that sends more than about 500 a day is blocked from sending for a day
const MAX_EMAILS_PER_DAY = 400

// Every request gets this answer, straight away, so neither the answer nor how long it takes
// reveals who has an account. The account is looked up and emailed after the answer is sent.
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

  const site = siteUrl(request)
  after(() => emailResetLink(parsed.data.email, site))

  return NextResponse.json(SENT)
}

async function emailResetLink(email: string, site: string) {
  try {
    const user = await getUserByEmail(email)
    if (!user) return

    // Stops the form being used to flood someone's inbox
    if ((await countRecentSelfResets(user.id)) >= MAX_EMAILS_PER_ACCOUNT_PER_HOUR) return

    if ((await countSelfResetsToday()) >= MAX_EMAILS_PER_DAY) {
      console.error(`Password reset email not sent: the daily limit of ${MAX_EMAILS_PER_DAY} has been reached`)
      return
    }

    const token = await createResetToken(user.id, false)
    await sendPasswordResetEmail(user.email, user.name, `${site}/auth/reset-password?token=${token}`)
  } catch (error) {
    console.error('Password reset email could not be sent:', error)
  }
}
