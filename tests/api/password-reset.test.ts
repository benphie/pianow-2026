import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const email = vi.hoisted(() => ({
  isEmailConfigured: vi.fn(() => true),
  sendPasswordResetEmail: vi.fn(async (_to: string, _name: string, _link: string) => {}),
}))
vi.mock('@/lib/email', () => email)

// Work the route leaves for after its answer; tests run it when they choose
const background = vi.hoisted(() => [] as Array<() => unknown>)
vi.mock('next/server', async original => ({
  ...(await original<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    background.push(task)
  },
}))
async function finishBackgroundWork() {
  while (background.length) await background.shift()!()
}

import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route'
import { POST as resetPassword } from '@/app/api/auth/reset-password/route'
import { POST as makeResetLink } from '@/app/api/admin/password-reset-link/route'
import { POST as login } from '@/app/api/auth/login/route'
import { GET as me } from '@/app/api/auth/me/route'
import { POST as signup } from '@/app/api/auth/signup/route'
import { apiRequest, makeUser, uniqueEmail } from '../helpers'

const oldPassword = 'correct-horse-battery'
const newPassword = 'a-brand-new-passphrase'
const sameAnswer = { message: "If an account uses that email, we've sent a link to reset its password. Check your inbox and spam folder." }

beforeEach(() => {
  email.isEmailConfigured.mockReturnValue(true)
  email.sendPasswordResetEmail.mockReset()
  email.sendPasswordResetEmail.mockResolvedValue(undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
})

async function makeAccount() {
  const address = uniqueEmail('reset')
  const res = await signup(apiRequest('/api/auth/signup', { method: 'POST', body: { name: 'Jane', email: address, password: oldPassword } }))
  const { token } = await res.json()
  return { email: address, token }
}

const askForEmail = (address: string) =>
  forgotPassword(apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email: address } }))
async function forgot(address: string) {
  const res = await askForEmail(address)
  await finishBackgroundWork()
  return res
}
const reset = (token: string, password: string) =>
  resetPassword(apiRequest('/api/auth/reset-password', { method: 'POST', body: { token, password } }))
const loginStatus = async (address: string, password: string) =>
  (await login(apiRequest('/api/auth/login', { method: 'POST', body: { email: address, password } }))).status

function emailedToken() {
  const link = email.sendPasswordResetEmail.mock.calls.at(-1)?.[2] ?? ''
  return new URL(link).searchParams.get('token') ?? ''
}

describe('asking for a reset email', () => {
  it('emails a reset link to the account', async () => {
    const account = await makeAccount()

    const res = await forgot(account.email)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(sameAnswer)
    expect(email.sendPasswordResetEmail).toHaveBeenCalledTimes(1)
    expect(email.sendPasswordResetEmail.mock.calls[0][0]).toBe(account.email)
    expect(email.sendPasswordResetEmail.mock.calls[0][2]).toContain('/auth/reset-password?token=')
  })

  it('gives the same answer for an email with no account, and sends nothing', async () => {
    const res = await forgot(uniqueEmail('nobody'))

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(sameAnswer)
    expect(email.sendPasswordResetEmail).not.toHaveBeenCalled()
  })

  it('finds the account when the email is typed with capitals and spaces', async () => {
    const account = await makeAccount()

    await forgot(`  ${account.email.toUpperCase()} `)

    expect(email.sendPasswordResetEmail).toHaveBeenCalledTimes(1)
  })

  it('sends at most 3 emails an hour to one account, with the same answer', async () => {
    const account = await makeAccount()

    for (let i = 0; i < 3; i++) await forgot(account.email)
    const fourth = await forgot(account.email)

    expect(fourth.status).toBe(200)
    expect(await fourth.json()).toEqual(sameAnswer)
    expect(email.sendPasswordResetEmail).toHaveBeenCalledTimes(3)
  })

  it('points people to the phone number while email is not set up', async () => {
    email.isEmailConfigured.mockReturnValue(false)

    const res = await forgot(uniqueEmail())

    expect(res.status).toBe(503)
    expect((await res.json()).error).toContain('0769397959')
  })

  it('gives the usual answer when the email fails to send', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const account = await makeAccount()
    email.sendPasswordResetEmail.mockRejectedValue(new Error('Invalid login'))

    const res = await forgot(account.email)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(sameAnswer)
  })

  it('answers before looking up the account, so its timing reveals nothing', async () => {
    const account = await makeAccount()

    const res = await askForEmail(account.email)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(sameAnswer)
    expect(email.sendPasswordResetEmail).not.toHaveBeenCalled()
    await finishBackgroundWork()
    expect(email.sendPasswordResetEmail).toHaveBeenCalledTimes(1)
  })

  it('refuses something that is not an email', async () => {
    expect((await forgot('not-an-email')).status).toBe(400)
  })
})

describe('choosing a new password from the link', () => {
  it('replaces the password', async () => {
    const account = await makeAccount()
    await forgot(account.email)

    const res = await reset(emailedToken(), newPassword)

    expect(res.status).toBe(200)
    expect(await loginStatus(account.email, newPassword)).toBe(200)
    expect(await loginStatus(account.email, oldPassword)).toBe(401)
  })

  it('signs out logins made before the reset', async () => {
    const account = await makeAccount()
    await new Promise(resolve => setTimeout(resolve, 1100))
    await forgot(account.email)

    await reset(emailedToken(), newPassword)

    expect((await me(apiRequest('/api/auth/me', { token: account.token }))).status).toBe(401)
  })

  it('refuses a link that was already used', async () => {
    const account = await makeAccount()
    await forgot(account.email)
    const token = emailedToken()
    await reset(token, newPassword)

    const res = await reset(token, 'yet-another-passphrase')

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('This reset link has expired or was already used. Ask for a new one.')
    expect(await loginStatus(account.email, newPassword)).toBe(200)
  })

  it('refuses a short password and keeps the link usable', async () => {
    const account = await makeAccount()
    await forgot(account.email)
    const token = emailedToken()

    const short = await reset(token, 'short')
    expect(short.status).toBe(400)
    expect((await short.json()).error).toMatch(/at least 8 characters/)

    expect((await reset(token, newPassword)).status).toBe(200)
  })
})

describe('an admin making a reset link', () => {
  const askForLink = (token: string | undefined, address: string) =>
    makeResetLink(apiRequest('/api/admin/password-reset-link', { method: 'POST', token, body: { email: address } }))

  it('requires a login', async () => {
    expect((await askForLink(undefined, uniqueEmail())).status).toBe(401)
  })

  it('is refused to people who are not admins', async () => {
    const { token } = await makeUser('teacher')
    const account = await makeAccount()

    expect((await askForLink(token, account.email)).status).toBe(403)
  })

  it('gives a link that resets the password, and lasts a day', async () => {
    const { token } = await makeUser('admin')
    const account = await makeAccount()

    const res = await askForLink(token, account.email.toUpperCase())
    const { link, expiresAt } = await res.json()

    expect(res.status).toBe(200)
    expect(new Date(expiresAt).getTime() - Date.now()).toBeGreaterThan(23 * 60 * 60 * 1000)
    expect(email.sendPasswordResetEmail).not.toHaveBeenCalled()
    expect((await reset(new URL(link).searchParams.get('token') ?? '', newPassword)).status).toBe(200)
    expect(await loginStatus(account.email, newPassword)).toBe(200)
  })

  it('says so when no account uses the email', async () => {
    const { token } = await makeUser('admin')

    const res = await askForLink(token, uniqueEmail('nobody'))

    expect(res.status).toBe(404)
    expect((await res.json()).error).toBe('No account uses that email')
  })

  it('works while email is not set up', async () => {
    email.isEmailConfigured.mockReturnValue(false)
    const { token } = await makeUser('admin')
    const account = await makeAccount()

    expect((await askForLink(token, account.email)).status).toBe(200)
  })
})
