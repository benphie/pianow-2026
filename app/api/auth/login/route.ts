import { NextRequest, NextResponse } from 'next/server'
import { getUserByEmail } from '@/lib/supabase-db'
import { verifyPassword, generateToken } from '@/lib/auth-utils'
import { clearLoginAttempts, reserveLoginAttempt } from '@/lib/login-attempts'
import { setSessionCookie } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Checked before looking up the account, so the answer doesn't reveal whether it exists
    if (!(await reserveLoginAttempt(email))) {
      return NextResponse.json(
        { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' },
        { status: 429 }
      )
    }

    // Get user from Supabase or mock storage
    const user = await getUserByEmail(email)

    if (!user || !user.password) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)
    
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    await clearLoginAttempts(email)

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email })

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user

    return setSessionCookie(request, NextResponse.json({ user: userWithoutPassword, token }), token)
  } catch (error: any) {
    console.error('Login error:', error)
    
    // Details stay in the server log; the browser gets a generic message
    if (error?.message?.includes('fetch') || error?.code === 'ENOTFOUND') {
      return NextResponse.json(
        { error: 'Sign-in is temporarily unavailable. Please try again in a few minutes.' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: 'Something went wrong while signing in. Please try again.' },
      { status: 500 }
    )
  }
}
