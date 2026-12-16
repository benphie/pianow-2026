import { afterEach, describe, expect, it, vi } from 'vitest'
import { consumeResetToken, countRecentSelfResets, createResetToken } from '@/lib/password-reset'
import { getSignedInUser, getUserPasswordHash, replacePasswordAndEndSessions } from '@/lib/supabase-db'
import { makeUser } from '../helpers'

afterEach(() => {
  vi.useRealTimers()
})

describe('password reset links', () => {
  it('works once', async () => {
    const { user } = await makeUser()
    const token = await createResetToken(user.id, false)

    expect(await consumeResetToken(token)).toBe(user.id)
    expect(await consumeResetToken(token)).toBeNull()
  })

  it('works only once when used twice at the same moment', async () => {
    const { user } = await makeUser()
    const token = await createResetToken(user.id, false)

    const results = await Promise.all([consumeResetToken(token), consumeResetToken(token)])

    expect(results.filter(id => id === user.id)).toHaveLength(1)
  })

  it('stops working an hour after it is emailed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const { user } = await makeUser()
    const token = await createResetToken(user.id, false)

    vi.setSystemTime(Date.now() + 61 * 60 * 1000)

    expect(await consumeResetToken(token)).toBeNull()
  })

  it('lasts a day when an admin makes it', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const { user } = await makeUser()
    const lasting = await createResetToken(user.id, true)
    vi.setSystemTime(Date.now() + 23 * 60 * 60 * 1000)
    expect(await consumeResetToken(lasting)).toBe(user.id)

    const expiring = await createResetToken(user.id, true)
    vi.setSystemTime(Date.now() + 25 * 60 * 60 * 1000)
    expect(await consumeResetToken(expiring)).toBeNull()
  })

  it('cancels older links when a new one is made', async () => {
    const { user } = await makeUser()
    const older = await createResetToken(user.id, false)
    const newer = await createResetToken(user.id, true)

    expect(await consumeResetToken(older)).toBeNull()
    expect(await consumeResetToken(newer)).toBe(user.id)
  })

  it('refuses a link that was never made', async () => {
    expect(await consumeResetToken('x'.repeat(43))).toBeNull()
  })

  it("counts an account's own requests from the last hour, not admin links", async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const { user } = await makeUser()
    await createResetToken(user.id, false)
    await createResetToken(user.id, false)
    await createResetToken(user.id, false)
    await createResetToken(user.id, true)
    expect(await countRecentSelfResets(user.id)).toBe(3)

    vi.setSystemTime(Date.now() + 61 * 60 * 1000)
    expect(await countRecentSelfResets(user.id)).toBe(0)
  })
})

describe('replacing a password after a reset', () => {
  it('saves the new password and ends every earlier login', async () => {
    const { user } = await makeUser()
    const issuedBefore = Math.floor(Date.now() / 1000) - 5

    await replacePasswordAndEndSessions(user.id, 'new-hash')

    expect(await getUserPasswordHash(user.id)).toBe('new-hash')
    expect(await getSignedInUser(user.id, issuedBefore)).toBeNull()
    expect(await getSignedInUser(user.id, Math.floor(Date.now() / 1000))).not.toBeNull()
  })
})
