// Students rate a teacher once for each lesson the teacher marked as done

import { supabaseAdmin as supabase, isSupabaseConfigured } from './supabase'

export interface TeacherReview {
  id: string
  bookingId: string
  teacherId: string
  studentId: string
  studentName: string // First name only, as shown on the teacher's profile
  rating: number
  comment?: string
  createdAt: string
}

export interface RatingSummary {
  average: number
  count: number
}

// Only used when no database is configured
const globalStore = globalThis as unknown as { __mockReviews?: Map<string, TeacherReview> }
const memoryReviews = (globalStore.__mockReviews ??= new Map())

function toReview(row: any): TeacherReview {
  return {
    id: row.id,
    bookingId: row.booking_id,
    teacherId: row.teacher_id,
    studentId: row.user_id,
    studentName: row.student_name ?? '',
    rating: row.rating,
    comment: row.comment ?? undefined,
    createdAt: row.created_at,
  }
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? ''

// Returns null when the lesson already has a review
export async function createReview(review: Omit<TeacherReview, 'id' | 'createdAt'>): Promise<TeacherReview | null> {
  if (!isSupabaseConfigured) {
    if ([...memoryReviews.values()].some(existing => existing.bookingId === review.bookingId)) return null
    const saved: TeacherReview = { ...review, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    memoryReviews.set(saved.id, saved)
    return saved
  }

  const { data, error } = await supabase
    .from('teacher_reviews')
    .insert({
      booking_id: review.bookingId,
      teacher_id: review.teacherId,
      user_id: review.studentId,
      student_name: review.studentName,
      rating: review.rating,
      comment: review.comment ?? null,
    })
    .select('*')
    .single()
  // 23505: the lesson's one review already exists
  if (error?.code === '23505') return null
  if (error) throw new Error(`Failed to save review: ${error.message}`)
  return toReview(data)
}

async function readReviews(column?: 'teacher_id' | 'user_id', value?: string): Promise<TeacherReview[]> {
  if (!isSupabaseConfigured) {
    const all = [...memoryReviews.values()]
    if (!column) return all
    return all.filter(review => (column === 'teacher_id' ? review.teacherId : review.studentId) === value)
  }

  let query = supabase.from('teacher_reviews').select('*')
  if (column) query = query.eq(column, value!)
  const { data, error } = await query
  if (error) throw new Error(`Failed to read reviews: ${error.message}`)
  return (data ?? []).map(toReview)
}

// Newest first
export async function getTeacherReviews(teacherId: string): Promise<TeacherReview[]> {
  return (await readReviews('teacher_id', teacherId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getReviewedBookingIds(studentId: string): Promise<Set<string>> {
  return new Set((await readReviews('user_id', studentId)).map(review => review.bookingId))
}

// Each teacher's average rating, to one decimal place, and how many reviews it comes from
export async function getRatingSummaries(): Promise<Map<string, RatingSummary>> {
  const totals = new Map<string, { sum: number; count: number }>()
  for (const review of await readReviews()) {
    const total = totals.get(review.teacherId) ?? { sum: 0, count: 0 }
    totals.set(review.teacherId, { sum: total.sum + review.rating, count: total.count + 1 })
  }
  return new Map(
    [...totals].map(([teacherId, { sum, count }]) => [teacherId, { average: Math.round((sum / count) * 10) / 10, count }])
  )
}
