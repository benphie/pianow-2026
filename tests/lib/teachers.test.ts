import { describe, expect, it, vi } from 'vitest'
import { createTeacher, getTeachers } from '@/lib/supabase-db'

// Stands in for a configured Supabase project, so an empty table and failures can be simulated
const db = vi.hoisted(() => ({ result: { data: null as unknown, error: null as unknown } }))

vi.mock('@/lib/supabase', () => {
  const query: Record<string, unknown> = {}
  query.select = () => query
  query.insert = () => query
  query.order = () => Promise.resolve(db.result)
  query.single = () => Promise.resolve(db.result)
  return { isSupabaseConfigured: true, supabaseAdmin: { from: () => query } }
})

describe('getTeachers with a database', () => {
  it('returns nobody when no teacher has joined', async () => {
    db.result = { data: [], error: null }

    await expect(getTeachers()).resolves.toEqual([])
  })

  // Showing "no teachers yet" here would hide everyone who has joined
  it('fails loudly when the database cannot be read', async () => {
    db.result = { data: null, error: { message: 'connection lost' } }

    await expect(getTeachers()).rejects.toThrow(/connection lost/)
  })
})

describe('createTeacher with a database', () => {
  it('fails loudly when the teacher was not saved', async () => {
    db.result = { data: null, error: { message: 'duplicate key value' } }

    await expect(createTeacher({ userId: 'user-1', name: 'Ada', bio: 'Pianist' })).rejects.toThrow(/duplicate key/)
  })
})
