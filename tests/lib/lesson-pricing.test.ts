import { describe, expect, it } from 'vitest'
import { formatUgx, lessonPrice, lessonStartsAt, lessonsOverlap } from '@/lib/lesson-pricing'

const teacher = { hourlyRate: 40_000, travelFee: 10_000 }

describe('lesson prices', () => {
  it('charges the hourly rate for the minutes booked', () => {
    expect(lessonPrice(teacher, 60, 'studio')).toBe(40_000)
    expect(lessonPrice(teacher, 45, 'online')).toBe(30_000)
    expect(lessonPrice(teacher, 90, 'studio')).toBe(60_000)
  })

  it('adds the travel fee only when the teacher comes to the student', () => {
    expect(lessonPrice(teacher, 60, 'home')).toBe(50_000)
  })

  it('rounds to whole shillings', () => {
    expect(lessonPrice({ hourlyRate: 25_001, travelFee: 0 }, 30, 'online')).toBe(12_501)
  })

  it('writes amounts in shillings with thousands separated', () => {
    expect(formatUgx(1_250_000)).toBe('UGX 1,250,000')
  })
})

describe('lesson times', () => {
  it('reads the date and time as East Africa Time', () => {
    expect(new Date(lessonStartsAt('2027-01-05', '09:30')).toISOString()).toBe('2027-01-05T06:30:00.000Z')
  })

  it('treats lessons that share any minute as overlapping', () => {
    const nine = { date: '2027-01-05', time: '09:00', durationMinutes: 60 }
    expect(lessonsOverlap(nine, { date: '2027-01-05', time: '09:45', durationMinutes: 30 })).toBe(true)
    expect(lessonsOverlap(nine, { date: '2027-01-05', time: '10:00', durationMinutes: 30 })).toBe(false)
    expect(lessonsOverlap(nine, { date: '2027-01-06', time: '09:00', durationMinutes: 60 })).toBe(false)
  })
})
