import { describe, expect, it, vi } from 'vitest'

const email = vi.hoisted(() => ({
  isEmailConfigured: vi.fn(() => true),
  sendPasswordResetEmail: vi.fn(async (_to: string, _name: string, _link: string) => {}),
}))
vi.mock('@/lib/email', () => email)

const background = vi.hoisted(() => [] as Array<() => unknown>)
vi.mock('next/server', async original => ({
  ...(await original<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    background.push(task)
  },
}))

import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route'
import { createResetToken } from '@/lib/password-reset'
import { apiRequest, makeUser } from '../helpers'

describe('the daily limit on reset emails', () => {
  it('stops sending at 400 a day, so the Gmail account is never blocked', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (let i = 0; i < 400; i++) {
      const { user } = await makeUser()
      await createResetToken(user.id, false)
    }
    const { user } = await makeUser()

    const res = await forgotPassword(apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email: user.email } }))
    while (background.length) await background.shift()!()

    expect(res.status).toBe(200)
    expect(email.sendPasswordResetEmail).not.toHaveBeenCalled()
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('daily limit'))
  })
})
