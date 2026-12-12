import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '') },
  },
  // tsconfig keeps JSX as it is for Next.js; tests that render a page need it compiled
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Real password hashing is slow by design, and slower still on a busy machine
    testTimeout: 20_000,
    // Blank Supabase settings force the in-memory store, so tests can never reach a real database
    env: {
      JWT_SECRET: 'test-only-secret-that-is-at-least-32-characters',
      NEXT_PUBLIC_SUPABASE_URL: '',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
      NEXT_PUBLIC_API_URL: '',
      NEXT_PUBLIC_GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com',
    },
  },
})
