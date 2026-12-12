import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { POST as logIn } from '@/app/api/auth/login/route'
import { POST as logOut } from '@/app/api/auth/logout/route'
import { GET as me } from '@/app/api/auth/me/route'
import { POST as signUp } from '@/app/api/auth/signup/route'
import { apiRequest, makeUser, uniqueEmail } from '../helpers'

const password = 'correct-horse-battery'

async function createAccount() {
  const email = uniqueEmail('session')
  const response = await signUp(apiRequest('/api/auth/signup', { method: 'POST', body: { email, password, name: 'Ada' } }))
  return { email, response }
}

describe('the session cookie', () => {
  it('is set by signing up and by logging in, and page scripts cannot read it', async () => {
    const { email, response: signedUp } = await createAccount()
    const loggedIn = await logIn(apiRequest('/api/auth/login', { method: 'POST', body: { email, password } }))

    for (const response of [signedUp, loggedIn]) {
      const { token } = await response.json()
      const cookie = response.headers.get('set-cookie')!
      expect(cookie).toContain(`pianow_session=${token}`)
      expect(cookie).toMatch(/HttpOnly/i)
      expect(cookie).toMatch(/SameSite=lax/i)
      expect(cookie).toMatch(/Path=\//i)
    }
  })

  it('is only sent over https when the site uses https', async () => {
    const body = JSON.stringify({ email: uniqueEmail('https'), password, name: 'Ada' })
    const response = await signUp(new NextRequest('https://pianow.test/api/auth/signup', { method: 'POST', body }))

    expect(response.headers.get('set-cookie')).toMatch(/Secure/i)
  })

  it('is not set when the password is wrong', async () => {
    const { email } = await createAccount()
    const response = await logIn(apiRequest('/api/auth/login', { method: 'POST', body: { email, password: 'wrong' } }))

    expect(response.status).toBe(401)
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  it('identifies the member without any other token', async () => {
    const { user, token } = await makeUser()
    const response = await me(
      new NextRequest('http://localhost/api/auth/me', { headers: { cookie: `pianow_session=${token}` } })
    )

    expect((await response.json()).user.id).toBe(user.id)
  })

  it('is removed by logging out', async () => {
    const response = await logOut()

    expect(response.headers.get('set-cookie')).toMatch(/pianow_session=;.*(Max-Age=0|Expires=Thu, 01 Jan 1970)/i)
  })
})
