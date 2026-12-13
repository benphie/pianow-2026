import { beforeEach, expect, it, vi } from 'vitest'
import { POST as login } from '@/app/api/auth/login/route'
import { GET as currentUser } from '@/app/api/auth/me/route'
import { generateToken } from '@/lib/auth-utils'
import { createUser } from '@/lib/supabase-db'
import { apiRequest } from '../helpers'

// Stands in for a configured Supabase project, so an outage can be simulated
const db = vi.hoisted(() => ({ result: { data: null as unknown, error: null as unknown } }))

vi.mock('@/lib/login-attempts', () => ({ reserveLoginAttempt: async () => true, clearLoginAttempts: async () => {} }))

vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = {}
  query.select = () => query
  query.eq = () => query
  query.insert = () => query
  query.single = () => Promise.resolve({ data: null, error: { message: 'connection lost' } })
  query.maybeSingle = () => Promise.resolve(db.result)
  return { isSupabaseConfigured: true, supabaseAdmin: { from: () => query } }
})

const token = generateToken({ userId: '6f1c2b8e-4d3a-4c5b-9e7f-0a1b2c3d4e5f', email: 'ada@test.dev' })
const status = async () => (await currentUser(apiRequest('/api/auth/me', { token }))).status

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

// The site signs people out when this answers 401
it('does not sign people out when the database cannot be reached', async () => {
  db.result = { data: null, error: { message: 'connection lost' } }

  expect(await status()).toBe(500)
})

it('signs out someone whose account no longer exists', async () => {
  db.result = { data: null, error: null }

  expect(await status()).toBe(401)
})

// Logins from before the site had its database carry IDs like "k3j9x2", which the database refuses to look up
it('signs out a login made before the site had its database', async () => {
  db.result = { data: null, error: { message: 'invalid input syntax for type uuid: "k3j9x2"' } }
  const oldToken = generateToken({ userId: 'k3j9x2', email: 'ada@test.dev' })

  expect((await currentUser(apiRequest('/api/auth/me', { token: oldToken }))).status).toBe(401)
})

it('does not claim the password is wrong when it could not be checked', async () => {
  db.result = { data: null, error: { message: 'connection lost' } }
  const body = { email: 'ada@test.dev', password: 'correct-horse-battery' }

  expect((await login(apiRequest('/api/auth/login', { method: 'POST', body }))).status).toBe(500)
})

it('does not claim an account was created when it was not saved', async () => {
  await expect(createUser({ email: 'ada@test.dev', name: 'Ada', password_hash: 'hash' })).rejects.toThrow(/connection lost/)
})
