import { after, NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { sendBookingNotice } from '@/lib/booking-notices'
import { createBooking, getStudentBookings } from '@/lib/bookings'
import { getReviewedBookingIds } from '@/lib/reviews'
import { lessonPrice, lessonStartsAt, todayInUganda } from '@/lib/lesson-pricing'
import { siteUrl } from '@/lib/site-url'
import { getTeachers } from '@/lib/supabase-db'
import { bookingInput, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_DAYS_AHEAD = 90
const MAX_WAITING_REQUESTS = 5

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status })

// The signed-in student's own lessons
export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response

    const [bookings, reviewed] = await Promise.all([
      getStudentBookings(auth.user.id),
      // The lessons matter more than the review flags, so a failure here only leaves the flags out
      getReviewedBookingIds(auth.user.id).catch(error => {
        console.error('Could not read reviews:', error)
        return null
      }),
    ])
    return NextResponse.json({
      bookings: bookings.map(booking => (reviewed ? { ...booking, reviewed: reviewed.has(booking.id) } : booking)),
    })
  } catch (error) {
    console.error('List lessons error:', error)
    return refuse('Your lessons could not be loaded. Please try again.', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response
    const { user } = auth

    const parsed = await parseBody(request, bookingInput)
    if (parsed.response) return parsed.response
    const lesson = parsed.data

    const teacher = (await getTeachers()).find(candidate => candidate.id === lesson.teacherId)
    if (!teacher) return refuse('Teacher not found', 404)
    if (teacher.userId === user.id) return refuse("You can't book a lesson with yourself.", 400)
    if (!teacher.acceptingBookings || !teacher.hourlyRate) return refuse("This teacher isn't taking bookings right now.", 409)
    if (!teacher.lessonTypes.includes(lesson.lessonType)) return refuse("This teacher doesn't offer that kind of lesson.", 409)

    const startsAt = lessonStartsAt(lesson.date, lesson.time)
    // A date like 31 February is read as a day in March, so check it comes back unchanged
    if (Number.isNaN(startsAt) || todayInUganda(startsAt) !== lesson.date) return refuse('Choose a date.', 400)
    if (startsAt <= Date.now()) return refuse('Choose a time that has not passed yet.', 400)
    if (startsAt > Date.now() + MAX_DAYS_AHEAD * DAY_MS) return refuse(`Choose a date within the next ${MAX_DAYS_AHEAD} days.`, 400)

    // A request whose time passed without an answer can no longer be cancelled, so it doesn't count
    const waiting = (await getStudentBookings(user.id)).filter(
      booking => booking.status === 'pending' && lessonStartsAt(booking.date, booking.time) > Date.now()
    ).length
    if (waiting >= MAX_WAITING_REQUESTS) {
      return refuse(
        `You have ${MAX_WAITING_REQUESTS} lesson requests waiting for an answer. Wait for a teacher to reply, or cancel one, before asking again.`,
        429
      )
    }

    const booking = await createBooking({
      studentId: user.id,
      studentName: user.name,
      teacherId: teacher.id,
      teacherName: teacher.name,
      lessonType: lesson.lessonType,
      date: lesson.date,
      time: lesson.time,
      durationMinutes: lesson.durationMinutes,
      price: lessonPrice({ hourlyRate: teacher.hourlyRate, travelFee: teacher.travelFee }, lesson.durationMinutes, lesson.lessonType),
      contactPhone: lesson.contactPhone,
      address: lesson.lessonType === 'home' ? lesson.address : undefined,
      goal: lesson.goal || undefined,
      notes: lesson.notes || undefined,
    })

    const site = siteUrl(request)
    after(() => sendBookingNotice('requested', booking, site))

    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    console.error('Request lesson error:', error)
    return refuse('Your request could not be sent. Please try again.', 500)
  }
}
