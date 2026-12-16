import { after, NextRequest, NextResponse } from 'next/server'
import { getOwnTeacherId, requireUser } from '@/lib/api-auth'
import { BookingEvent, sendBookingNotice } from '@/lib/booking-notices'
import { changeBookingStatus, getBooking, getTeacherBookings } from '@/lib/bookings'
import { lessonStartsAt, lessonsOverlap } from '@/lib/lesson-pricing'
import { siteUrl } from '@/lib/site-url'
import { bookingAction, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status })

// The teacher accepts, declines or finishes a lesson; either side can cancel one that hasn't started
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response
    const { user } = auth

    const parsed = await parseBody(request, bookingAction)
    if (parsed.response) return parsed.response
    const { action } = parsed.data

    const booking = await getBooking((await params).id)
    const isStudent = booking?.studentId === user.id
    // A booking keeps no teacher once that teacher is removed, so someone with no teacher profile must not match it
    const ownTeacherId = booking ? await getOwnTeacherId(user) : null
    const isTeacher = ownTeacherId !== null && ownTeacherId === booking?.teacherId
    if (!booking || (!isStudent && !isTeacher)) return refuse('Lesson not found', 404)

    if (action !== 'cancel' && !isTeacher) return refuse('Only the teacher can do that.', 403)
    const started = lessonStartsAt(booking.date, booking.time) <= Date.now()

    let updated = null
    // Nobody needs an email when a lesson is marked done
    let event: BookingEvent | null = null
    if (action === 'accept') {
      if (started) return refuse("This lesson's time has passed.", 409)
      const clash = (await getTeacherBookings(booking.teacherId)).some(
        other => other.id !== booking.id && other.status === 'confirmed' && lessonsOverlap(other, booking)
      )
      if (clash) return refuse('You already have a lesson at that time.', 409)
      updated = await changeBookingStatus(booking.id, ['pending'], 'confirmed')
      event = 'accepted'
    } else if (action === 'decline') {
      updated = await changeBookingStatus(booking.id, ['pending'], 'declined')
      event = 'declined'
    } else if (action === 'complete') {
      if (!started) return refuse('You can mark a lesson as done once it has started.', 409)
      updated = await changeBookingStatus(booking.id, ['confirmed'], 'completed')
    } else {
      if (started) return refuse('This lesson has already started, so it can no longer be cancelled.', 409)
      updated = await changeBookingStatus(booking.id, ['pending', 'confirmed'], 'cancelled')
      event = isTeacher ? 'cancelledByTeacher' : 'cancelledByStudent'
    }

    if (!updated) return refuse('This lesson has changed since you opened the page. Refresh to see it.', 409)

    if (event) {
      const site = siteUrl(request)
      const [notice, changed] = [event, updated]
      after(() => sendBookingNotice(notice, changed, site))
    }

    return NextResponse.json({ booking: updated })
  } catch (error) {
    console.error('Change lesson error:', error)
    return refuse('The lesson could not be updated. Please try again.', 500)
  }
}
