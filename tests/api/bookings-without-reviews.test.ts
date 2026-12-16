import { describe, expect, it, vi } from 'vitest'

// As when the site is updated before the database has its reviews table
vi.mock('@/lib/reviews', () => ({
  getReviewedBookingIds: vi.fn(async () => {
    throw new Error('relation "teacher_reviews" does not exist')
  }),
}))

import { GET as myBookings } from '@/app/api/bookings/route'
import { createBooking } from '@/lib/bookings'
import { apiRequest, makeTeacher, makeUser } from '../helpers'

describe('my lessons when reviews cannot be read', () => {
  it('still lists the lessons, without saying which were reviewed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const teacher = await makeTeacher()
    const student = await makeUser()
    const booking = await createBooking({
      studentId: student.user.id,
      studentName: 'Sarah',
      teacherId: teacher.profile.id,
      teacherName: teacher.profile.name,
      lessonType: 'online',
      date: '2026-01-05',
      time: '10:00',
      durationMinutes: 60,
      price: 40_000,
      contactPhone: '0700 123456',
      status: 'completed',
    })

    const res = await myBookings(apiRequest('/api/bookings', { token: student.token }))

    expect(res.status).toBe(200)
    const { bookings } = await res.json()
    expect(bookings).toHaveLength(1)
    expect(bookings[0].id).toBe(booking.id)
    expect(bookings[0].reviewed).toBeUndefined()
  })
})
