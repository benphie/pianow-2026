// One-time links for choosing a new password. Only a hash of each link's token is stored,
// so the database alone can't be used to reset anyone's password.

import { createHash, randomBytes } from 'crypto'
import { supabaseAdmin as supabase, isSupabaseConfigured } from './supabase'

const HOUR_MS = 60 * 60 * 1000
const EMAILED_LINK_LIFETIME_MS = HOUR_MS
export const ADMIN_LINK_LIFETIME_MS = 24 * HOUR_MS

interface ResetRecord {
  userId: string
  expiresAt: number
  usedAt: number | null
  madeByAdmin: boolean
  createdAt: number
}

// Only used when no database is configured
const globalStore = globalThis as unknown as { __mockPasswordResets?: Map<string, ResetRecord> }
const memoryResets = (globalStore.__mockPasswordResets ??= new Map())

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

// Makes a link token for the account and cancels its earlier unused ones.
// Admin links last a day, because they're sent by message and may not be read at once.
export async function createResetToken(userId: string, byAdmin: boolean): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  const expiresAt = now + (byAdmin ? ADMIN_LINK_LIFETIME_MS : EMAILED_LINK_LIFETIME_MS)

  if (!isSupabaseConfigured) {
    for (const record of memoryResets.values()) {
      if (record.userId === userId && record.usedAt === null) record.usedAt = now
    }
    memoryResets.set(hashToken(token), { userId, expiresAt, usedAt: null, madeByAdmin: byAdmin, createdAt: now })
    return token
  }

  const { error: cancelError } = await supabase
    .from('password_resets')
    .update({ used_at: new Date(now).toISOString() })
    .eq('user_id', userId)
    .is('used_at', null)
  if (cancelError) throw new Error(`Failed to cancel older reset links: ${cancelError.message}`)

  const { error } = await supabase.from('password_resets').insert({
    user_id: userId,
    token_hash: hashToken(token),
    expires_at: new Date(expiresAt).toISOString(),
    made_by_admin: byAdmin,
  })
  if (error) throw new Error(`Failed to save reset link: ${error.message}`)

  return token
}

// How many reset emails the account asked for in the last hour
export async function countRecentSelfResets(userId: string): Promise<number> {
  return countSelfResets(Date.now() - HOUR_MS, userId)
}

// How many reset emails everyone asked for in the last day
export async function countSelfResetsToday(): Promise<number> {
  return countSelfResets(Date.now() - 24 * HOUR_MS)
}

async function countSelfResets(cutoff: number, userId?: string): Promise<number> {

  if (!isSupabaseConfigured) {
    return [...memoryResets.values()].filter(
      record => (userId === undefined || record.userId === userId) && !record.madeByAdmin && record.createdAt >= cutoff
    ).length
  }

  let query = supabase
    .from('password_resets')
    .select('id', { count: 'exact', head: true })
    .eq('made_by_admin', false)
    .gte('created_at', new Date(cutoff).toISOString())
  if (userId !== undefined) query = query.eq('user_id', userId)
  const { count, error } = await query
  if (error) throw new Error(`Failed to count reset links: ${error.message}`)
  return count ?? 0
}

// Uses up a link. Returns the account it belongs to, or null when it's unknown, expired or already used.
// Checking and marking it used happen in one update, so a link sent twice at once works only once.
export async function consumeResetToken(token: string): Promise<string | null> {
  const tokenHash = hashToken(token)
  const now = Date.now()

  if (!isSupabaseConfigured) {
    const record = memoryResets.get(tokenHash)
    if (!record || record.usedAt !== null || record.expiresAt <= now) return null
    record.usedAt = now
    return record.userId
  }

  const { data, error } = await supabase
    .from('password_resets')
    .update({ used_at: new Date(now).toISOString() })
    .eq('token_hash', tokenHash)
    .is('used_at', null)
    .gt('expires_at', new Date(now).toISOString())
    .select('user_id')
    .maybeSingle()
  if (error) throw new Error(`Failed to use reset link: ${error.message}`)
  return data?.user_id ?? null
}
