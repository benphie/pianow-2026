import { afterEach, expect, it, vi } from 'vitest'

// Each test loads the module fresh, because the check runs when the site starts
const load = () => import('@/lib/supabase')

const URL = 'https://abcdefghijklmnop.supabase.co'
const SERVICE_KEY = 'service-key-for-tests-that-is-long-enough'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

function setUp(env: Record<string, string>) {
  for (const name of ['VERCEL_ENV', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_API_URL']) {
    vi.stubEnv(name, env[name] ?? '')
  }
  vi.resetModules()
}

it('refuses to run the live site without a database', async () => {
  setUp({ VERCEL_ENV: 'production' })

  await expect(load()).rejects.toThrow(/NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY/)
})

it('names only the setting that is missing', async () => {
  setUp({ VERCEL_ENV: 'production', NEXT_PUBLIC_SUPABASE_URL: URL, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-key-for-tests-that-is-long-enough' })

  await expect(load()).rejects.toThrow(/Add SUPABASE_SERVICE_ROLE_KEY to/)
})

it('does not show the keys in the message', async () => {
  setUp({ VERCEL_ENV: 'production', SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY })

  await expect(load()).rejects.toThrow(/^(?![\s\S]*service-key-for-tests)/)
})

it('runs the live site when the database is set up', async () => {
  setUp({ VERCEL_ENV: 'production', NEXT_PUBLIC_SUPABASE_URL: URL, SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY })

  expect((await load()).isSupabaseConfigured).toBe(true)
})

it('still runs previews and local copies without a database', async () => {
  for (const VERCEL_ENV of ['preview', '']) {
    setUp({ VERCEL_ENV })
    expect((await load()).isSupabaseConfigured).toBe(false)
  }
})
