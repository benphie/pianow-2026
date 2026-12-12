import { expect, it, vi } from 'vitest'
import {
  createTeacherApplication,
  getTeacherApplicationByEmail,
  getTeacherApplications,
  updateTeacherApplicationStatus,
  updateUserRole,
} from '@/lib/supabase-db'

// A configured Supabase project that fails every request
vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = {}
  for (const step of ['select', 'insert', 'update', 'eq', 'order', 'limit', 'single', 'maybeSingle']) query[step] = () => query
  query.then = (resolve: (value: unknown) => void) => resolve({ data: null, error: { message: 'connection lost' } })
  return { isSupabaseConfigured: true, supabaseAdmin: { from: () => query } }
})

// Otherwise applicants would be told "submitted", and admins "no applications", when neither is true
it.each([
  ['saving an application', () => createTeacherApplication({ firstName: 'Ada', email: 'ada@test.dev' })],
  ['listing applications', () => getTeacherApplications()],
  ['finding an application', () => getTeacherApplicationByEmail('ada@test.dev')],
  ['recording a decision', () => updateTeacherApplicationStatus('app-1', 'approved')],
  ['changing a role', () => updateUserRole('user-1', 'teacher')],
])('%s fails loudly when the database does', async (_label, run) => {
  await expect(run()).rejects.toThrow(/connection lost/)
})
