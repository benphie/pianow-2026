import { readFileSync } from 'fs'
import { afterEach, expect, it, vi } from 'vitest'

// The live lesson_bookings table keys bookings by UUID, so every booking ID must be one
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const lesson = {
  studentId: '11111111-1111-4111-8111-111111111111',
  studentName: 'Amina',
  teacherId: '22222222-2222-4222-8222-222222222222',
  teacherName: 'Grace',
  lessonType: 'online' as const,
  date: '2027-01-10',
  time: '10:00',
  durationMinutes: 60,
  price: 50000,
  contactPhone: '+256700000000',
}

afterEach(() => {
  vi.doUnmock('@/lib/supabase')
  vi.resetModules()
})

// A database stand-in that records what was asked of it
function useDatabase() {
  const calls: { table: string; inserted?: any }[] = []
  const query: any = {
    select: () => query,
    eq: () => query,
    in: () => query,
    update: () => query,
    maybeSingle: async () => ({ data: null, error: null }),
    single: async () => ({ data: { ...calls.at(-1)?.inserted, created_at: 'now' }, error: null }),
  }
  vi.doMock('@/lib/supabase', () => ({
    isSupabaseConfigured: true,
    supabaseAdmin: {
      from: (table: string) => {
        calls.push({ table })
        return { ...query, insert: (row: any) => { calls.at(-1)!.inserted = row; return query } }
      },
    },
  }))
  return calls
}

it('gives a new booking a UUID', async () => {
  const calls = useDatabase()
  const { createBooking } = await import('@/lib/bookings')

  const booking = await createBooking(lesson)

  expect(calls[0].inserted.id).toMatch(UUID)
  expect(booking.id).toMatch(UUID)
})

it('finds nothing for an ID that is not a UUID, without asking the database', async () => {
  const calls = useDatabase()
  const { getBooking, changeBookingStatus } = await import('@/lib/bookings')

  expect(await getBooking('booking-1')).toBeNull()
  expect(await changeBookingStatus('booking-1', ['pending'], 'confirmed')).toBeNull()
  expect(calls).toHaveLength(0)
})

it('keys bookings and their reviews by UUID in the schema, as the live database does', () => {
  const schema = readFileSync('supabase/schema.sql', 'utf8')

  expect(schema).toMatch(/CREATE TABLE IF NOT EXISTS lesson_bookings \(\s*id UUID PRIMARY KEY DEFAULT gen_random_uuid\(\)/)
  expect(schema).toMatch(/booking_id UUID NOT NULL UNIQUE REFERENCES lesson_bookings\(id\)/)
})
