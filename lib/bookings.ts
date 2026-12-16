// Private lesson bookings. A student asks, the teacher accepts or declines,
// and the student pays the teacher directly.

import { randomUUID } from 'crypto'
import { supabaseAdmin as supabase, isSupabaseConfigured } from './supabase'
import type { BookingStatus, LessonBooking } from './types'

export type NewBooking = Omit<LessonBooking, 'id' | 'createdAt' | 'status'> & { status?: BookingStatus }

// Only used when no database is configured
const globalStore = globalThis as unknown as { __mockBookings?: Map<string, LessonBooking> }
const memoryBookings = (globalStore.__mockBookings ??= new Map())

// Bookings are keyed by UUID, and the database refuses any other ID instead of finding nothing
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function toBooking(row: any): LessonBooking {
  return {
    id: row.id,
    studentId: row.user_id,
    studentName: row.student_name ?? '',
    teacherId: row.teacher_id,
    teacherName: row.teacher_name,
    lessonType: row.lesson_type,
    date: row.booking_date,
    // Postgres gives times as HH:MM:SS
    time: String(row.booking_time).slice(0, 5),
    durationMinutes: row.duration_minutes,
    price: Number(row.price),
    contactPhone: row.contact_phone ?? '',
    address: row.address ?? undefined,
    goal: row.goal ?? undefined,
    notes: row.notes ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  }
}

const byLessonTime = (a: LessonBooking, b: LessonBooking) =>
  `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)

export async function createBooking(booking: NewBooking): Promise<LessonBooking> {
  const id = randomUUID()
  const status = booking.status ?? 'pending'

  if (!isSupabaseConfigured) {
    const saved: LessonBooking = { ...booking, id, status, createdAt: new Date().toISOString() }
    memoryBookings.set(id, saved)
    return saved
  }

  const { data, error } = await supabase
    .from('lesson_bookings')
    .insert({
      id,
      user_id: booking.studentId,
      student_name: booking.studentName,
      teacher_id: booking.teacherId,
      teacher_name: booking.teacherName,
      lesson_type: booking.lessonType,
      booking_date: booking.date,
      booking_time: booking.time,
      duration_minutes: booking.durationMinutes,
      price: booking.price,
      contact_phone: booking.contactPhone,
      address: booking.address ?? null,
      goal: booking.goal ?? null,
      notes: booking.notes ?? null,
      status,
    })
    .select('*')
    .single()
  if (error) throw new Error(`Failed to save lesson request: ${error.message}`)
  return toBooking(data)
}

export async function getBooking(id: string): Promise<LessonBooking | null> {
  if (!UUID.test(id)) return null
  if (!isSupabaseConfigured) return memoryBookings.get(id) ?? null

  const { data, error } = await supabase.from('lesson_bookings').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(`Failed to read lesson: ${error.message}`)
  return data ? toBooking(data) : null
}

async function listBookings(column: 'user_id' | 'teacher_id', value: string): Promise<LessonBooking[]> {
  if (!isSupabaseConfigured) {
    const key = column === 'user_id' ? 'studentId' : 'teacherId'
    return [...memoryBookings.values()].filter(booking => booking[key] === value).sort(byLessonTime)
  }

  const { data, error } = await supabase.from('lesson_bookings').select('*').eq(column, value)
  if (error) throw new Error(`Failed to read lessons: ${error.message}`)
  return (data ?? []).map(toBooking).sort(byLessonTime)
}

export const getStudentBookings = (studentId: string) => listBookings('user_id', studentId)
export const getTeacherBookings = (teacherId: string) => listBookings('teacher_id', teacherId)

// Moves the booking to `to` only if it is still in one of `from`, so two people acting at once can't both win.
// Returns null when the booking had already changed.
export async function changeBookingStatus(
  id: string,
  from: BookingStatus[],
  to: BookingStatus
): Promise<LessonBooking | null> {
  if (!UUID.test(id)) return null
  if (!isSupabaseConfigured) {
    const booking = memoryBookings.get(id)
    if (!booking || !from.includes(booking.status)) return null
    const updated = { ...booking, status: to }
    memoryBookings.set(id, updated)
    return updated
  }

  const { data, error } = await supabase
    .from('lesson_bookings')
    .update({ status: to })
    .eq('id', id)
    .in('status', from)
    .select('*')
    .maybeSingle()
  if (error) throw new Error(`Failed to update lesson: ${error.message}`)
  return data ? toBooking(data) : null
}
