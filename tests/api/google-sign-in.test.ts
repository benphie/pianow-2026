import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST as googleSignIn } from '@/app/api/auth/google/route'
import { POST as login } from '@/app/api/auth/login/route'
import { GET as currentUser } from '@/app/api/auth/me/route'
import { POST as signup } from '@/app/api/auth/signup/route'
import { apiRequest, uniqueEmail } from '../helpers'

const CLIENT_ID = 'test-client-id.apps.googleusercontent.com'
const password = 'correct-horse-battery'
let googleKey: CryptoKey
let otherKey: CryptoKey

// Google's published keys are replaced by one made here; checking the signature stays real
beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  googleKey = pair.privateKey
  otherKey = (await generateKeyPair('RS256')).privateKey
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: 'key-1', alg: 'RS256', use: 'sig' }
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ keys: [jwk] })))
})

let counter = 0
let googleId = ''
beforeEach(() => {
  googleId = `google-${++counter}`
})

const gmail = () => uniqueEmail().replace('@test.dev', '@gmail.com')

interface Options { key?: CryptoKey; audience?: string; issuer?: string; expires?: string }

async function credential(claims: Record<string, unknown>, options: Options = {}) {
  return new SignJWT({ sub: googleId, name: 'Ada Obi', email_verified: true, ...claims })
    .setProtectedHeader({ alg: 'RS256', kid: 'key-1' })
    .setIssuer(options.issuer ?? 'https://accounts.google.com')
    .setAudience(options.audience ?? CLIENT_ID)
    .setIssuedAt()
    .setExpirationTime(options.expires ?? '5m')
    .sign(options.key ?? googleKey)
}

async function signIn(claims: Record<string, unknown>, options?: Options) {
  const body = { credential: await credential(claims, options) }
  const res = await googleSignIn(apiRequest('/api/auth/google', { method: 'POST', body }))
  return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie') }
}

async function register(email: string) {
  const res = await signup(apiRequest('/api/auth/signup', { method: 'POST', body: { name: 'Ada', email, password } }))
  return res.json()
}

const meStatus = async (token: string) => (await currentUser(apiRequest('/api/auth/me', { token }))).status
const passwordStatus = async (email: string) =>
  (await login(apiRequest('/api/auth/login', { method: 'POST', body: { email, password } }))).status

describe('signing in with Google', () => {
  it('sets the login cookie, without which the member would be shown the landing page', async () => {
    const { body, cookie } = await signIn({ email: gmail() })

    expect(cookie).toContain(`pianow_session=${body.token}`)
  })

  it('creates an account the first time and returns to it after that', async () => {
    const email = gmail()

    const first = await signIn({ email })
    const second = await signIn({ email })

    expect(first.status).toBe(200)
    expect(first.body.user).toMatchObject({ email, name: 'Ada Obi', role: 'user' })
    expect(second.body.user.id).toBe(first.body.user.id)
    expect(await meStatus(second.body.token)).toBe(200)
    expect(JSON.stringify(first.body)).not.toMatch(/password|google-\d/)
  })

  it('returns to the same account when the Google email changes', async () => {
    const first = await signIn({ email: gmail() })

    expect((await signIn({ email: gmail() })).body.user.id).toBe(first.body.user.id)
  })

  it('gets someone who forgot their password back into their account', async () => {
    const email = gmail()
    const { user } = await register(email)

    const { status, body } = await signIn({ email: email.toUpperCase() })

    expect(status).toBe(200)
    expect(body).toMatchObject({ user: { id: user.id }, linked: true })
  })

  // Sign-up never checks who owns an email, so whoever set the old password may be someone else
  it('shuts out whoever had the old password when an account is linked', async () => {
    const email = gmail()
    const { token: oldToken } = await register(email)
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 2000 })

    const { body } = await signIn({ email })

    expect(await passwordStatus(email)).toBe(401)
    expect(await meStatus(oldToken)).toBe(401)
    expect(await meStatus(body.token)).toBe(200)
    vi.useRealTimers()
  })

  it('links a Google Workspace address', async () => {
    const email = uniqueEmail()
    const { user } = await register(email)

    expect((await signIn({ email, hd: 'test.dev' })).body.user.id).toBe(user.id)
  })

  // Google only vouches for who owns an address today when it runs that address
  it('does not open an existing account for an address Google does not run', async () => {
    const email = uniqueEmail()
    await register(email)

    expect((await signIn({ email })).status).toBe(409)
    expect(await passwordStatus(email)).toBe(200)
  })

  it('does not open an account already linked to another Google account', async () => {
    const email = gmail()
    await signIn({ email })
    googleId = 'google-someone-else'

    expect((await signIn({ email })).status).toBe(409)
  })

  it.each<[string, Record<string, unknown>, () => Options]>([
    ['signed by someone else', {}, () => ({ key: otherKey })],
    ['meant for another website', {}, () => ({ audience: 'other.apps.googleusercontent.com' })],
    ['not issued by Google', {}, () => ({ issuer: 'https://evil.example' })],
    ['that has expired', {}, () => ({ expires: '-1m' })],
    ['with an unverified email', { email_verified: false }, () => ({})],
  ])('refuses a credential %s', async (_label, claims, options) => {
    const { status, body } = await signIn({ email: gmail(), ...claims }, options())

    expect(status).toBe(401)
    expect(body.token).toBeUndefined()
  })

  it('refuses a request without a credential', async () => {
    const res = await googleSignIn(apiRequest('/api/auth/google', { method: 'POST', body: { email: gmail() } }))

    expect(res.status).toBe(400)
  })

  it('is off until a client ID is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', '')

    expect((await signIn({ email: gmail() })).status).toBe(503)
    vi.unstubAllEnvs()
  })
})
