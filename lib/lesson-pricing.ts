// Prices and times for private lessons. Safe to use in the browser.

import type { LessonType } from './types'

export const LESSON_TYPES: readonly LessonType[] = ['home', 'studio', 'online']
export const LESSON_LENGTHS = [30, 45, 60, 90] as const

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  home: "At the student's home",
  studio: "At the teacher's place",
  online: 'Online video call',
}

// Prices are whole Uganda shillings. The travel fee is only for lessons at the student's home.
export function lessonPrice(
  teacher: { hourlyRate: number; travelFee: number },
  minutes: number,
  lessonType: LessonType
): number {
  const lesson = Math.round((teacher.hourlyRate * minutes) / 60)
  return lesson + (lessonType === 'home' ? teacher.travelFee : 0)
}

export function formatUgx(amount: number): string {
  return `UGX ${Math.round(amount).toLocaleString('en-US')}`
}

// Lesson dates and times are East Africa Time, which has no daylight saving
export function lessonStartsAt(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00+03:00`)
}

interface LessonSlot {
  date: string
  time: string
  durationMinutes: number
}

export function lessonsOverlap(a: LessonSlot, b: LessonSlot): boolean {
  const aStart = lessonStartsAt(a.date, a.time)
  const bStart = lessonStartsAt(b.date, b.time)
  return aStart < bStart + b.durationMinutes * 60_000 && bStart < aStart + a.durationMinutes * 60_000
}

// Today's date in East Africa Time, as YYYY-MM-DD
export function todayInUganda(now = Date.now()): string {
  return new Date(now + 3 * 60 * 60_000).toISOString().slice(0, 10)
}

export function formatLessonDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
