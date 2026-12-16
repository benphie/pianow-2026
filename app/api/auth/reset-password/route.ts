import { NextRequest, NextResponse } from 'next/server'
import { hashPassword } from '@/lib/auth-utils'
import { clearLoginAttempts } from '@/lib/login-attempts'
import { consumeResetToken } from '@/lib/password-reset'
import { getUserById, replacePasswordAndEndSessions } from '@/lib/supabase-db'
import { resetPasswordInput } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const EXPIRED = 'This reset link has expired or was already used. Ask for a new one.'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON' }, { status: 400 })
  }

  const parsed = resetPasswordInput.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return NextResponse.json({ error: issue.path[0] === 'token' ? EXPIRED : issue.message }, { status: 400 })
  }

  try {
    // Checked before the link is used up, so a password that's refused doesn't waste the link
    const passwordHash = await hashPassword(parsed.data.password)

    const userId = await consumeResetToken(parsed.data.token)
    if (!userId) return NextResponse.json({ error: EXPIRED }, { status: 400 })

    await replacePasswordAndEndSessions(userId, passwordHash)

    const user = await getUserById(userId)
    if (user) await clearLoginAttempts(user.email)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json({ error: 'Something went wrong while saving your new password. Please try again.' }, { status: 500 })
  }
}
