import { describe, expect, it, vi } from 'vitest'

// Reviews send no email, but the booking routes they sit beside may
vi.mock('@/lib/email', () => ({ isEmailConfigured: () => false, sendNoticeEmail: vi.fn() }))

import { GET as myBookings } from '@/app/api/bookings/route'
import { POST as review } from '@/app/api/bookings/[id]/review/route'
import { createBooking } from '@/lib/bookings'
import { todayInUganda } from '@/lib/lesson-pricing'
import { getRatingSummaries, getTeacherReviews } from '@/lib/reviews'
import { BookingStatus } from '@/lib/types'
import { apiRequest, makeTeacher, makeUser, routeContext } from '../helpers'

const yesterday = () => todayInUganda(Date.now() - 24 * 60 * 60 * 1000)

async function lesson(status: BookingStatus = 'completed') {
  const teacher = await makeTeacher()
  const student = await makeUser()
  const booking = await createBooking({
    studentId: student.user.id,
    studentName: 'Sarah Nakato',
    teacherId: teacher.profile.id,
    teacherName: teacher.profile.name,
    lessonType: 'online',
    date: yesterday(),
    time: '10:00',
    durationMinutes: 60,
    price: 40_000,
    contactPhone: '0700 123456',
    status,
  })
  return { teacher, student, booking }
}

const rate = (id: string, token: string, body: unknown) =>
  review(apiRequest(`/api/bookings/${id}/review`, { method: 'POST', token, body }), routeContext(id))

describe('reviewing a teacher', () => {
  it('saves a rating and comment for a lesson that is done, under the first name only', async () => {
    const { teacher, student, booking } = await lesson()

    const res = await rate(booking.id, student.token, { rating: 5, comment: 'Patient and clear.' })

    expect(res.status).toBe(201)
    const reviews = await getTeacherReviews(teacher.profile.id)
    expect(reviews).toHaveLength(1)
    expect(reviews[0]).toMatchObject({ rating: 5, comment: 'Patient and clear.', studentName: 'Sarah' })
  })

  it('works out each teacher’s average and count', async () => {
    const first = await lesson()
    await rate(first.booking.id, first.student.token, { rating: 5 })
    const second = await createBooking({ ...first.booking, studentId: first.student.user.id, status: 'completed' })
    await rate(second.id, first.student.token, { rating: 4 })

    const summary = (await getRatingSummaries()).get(first.teacher.profile.id)

    expect(summary).toEqual({ average: 4.5, count: 2 })
  })

  it('only takes reviews for lessons that are done', async () => {
    const { student, booking } = await lesson('confirmed')

    const res = await rate(booking.id, student.token, { rating: 5 })

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('You can review a lesson once your teacher marks it as done.')
  })

  it('takes one review per lesson', async () => {
    const { student, booking } = await lesson()
    await rate(booking.id, student.token, { rating: 5 })

    const res = await rate(booking.id, student.token, { rating: 1 })

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('You have already reviewed this lesson.')
  })

  it('only lets the student who had the lesson review it', async () => {
    const { teacher, booking } = await lesson()
    const someoneElse = await makeUser()

    expect((await rate(booking.id, someoneElse.token, { rating: 1 })).status).toBe(404)
    expect((await rate(booking.id, teacher.token, { rating: 5 })).status).toBe(404)
  })

  it('needs a whole number of stars from 1 to 5', async () => {
    const { student, booking } = await lesson()

    expect((await rate(booking.id, student.token, { rating: 6 })).status).toBe(400)
    expect((await rate(booking.id, student.token, { rating: 2.5 })).status).toBe(400)
  })

  it('tells the student which of their lessons they have reviewed', async () => {
    const { student, booking } = await lesson()
    await rate(booking.id, student.token, { rating: 4 })

    const { bookings } = await (await myBookings(apiRequest('/api/bookings', { token: student.token }))).json()

    expect(bookings[0]).toMatchObject({ id: booking.id, reviewed: true })
  })
})
