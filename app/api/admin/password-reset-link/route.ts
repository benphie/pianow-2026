import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { ADMIN_LINK_LIFETIME_MS, createResetToken } from '@/lib/password-reset'
import { siteUrl } from '@/lib/site-url'
import { getUserByEmail } from '@/lib/supabase-db'
import { forgotPasswordInput, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

// For people who can't get the reset email: an admin sends them this link by message instead
export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request, ['admin'])
    if (auth.response) return auth.response

    const parsed = await parseBody(request, forgotPasswordInput)
    if (parsed.response) return parsed.response

    const user = await getUserByEmail(parsed.data.email)
    if (!user) return NextResponse.json({ error: 'No account uses that email' }, { status: 404 })

    const token = await createResetToken(user.id, true)

    return NextResponse.json({
      link: `${siteUrl(request)}/auth/reset-password?token=${token}`,
      expiresAt: new Date(Date.now() + ADMIN_LINK_LIFETIME_MS).toISOString(),
    })
  } catch (error) {
    console.error('Admin reset link error:', error)
    return NextResponse.json({ error: 'Something went wrong while making the link. Please try again.' }, { status: 500 })
  }
}
