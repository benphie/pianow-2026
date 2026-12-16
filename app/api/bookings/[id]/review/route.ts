import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { getBooking } from '@/lib/bookings'
import { createReview, firstName } from '@/lib/reviews'
import { parseBody, reviewInput } from '@/lib/validation'

export const dynamic = 'force-dynamic'

// The student rates the teacher once the teacher has marked the lesson as done, so reviews come from real lessons
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response

    const parsed = await parseBody(request, reviewInput)
    if (parsed.response) return parsed.response

    const booking = await getBooking((await params).id)
    if (!booking || booking.studentId !== auth.user.id || !booking.teacherId) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
    }
    if (booking.status !== 'completed') {
      return NextResponse.json({ error: 'You can review a lesson once your teacher marks it as done.' }, { status: 409 })
    }

    const review = await createReview({
      bookingId: booking.id,
      teacherId: booking.teacherId,
      studentId: auth.user.id,
      studentName: firstName(booking.studentName || auth.user.name),
      rating: parsed.data.rating,
      comment: parsed.data.comment || undefined,
    })
    if (!review) return NextResponse.json({ error: 'You have already reviewed this lesson.' }, { status: 409 })

    return NextResponse.json({ review }, { status: 201 })
  } catch (error) {
    console.error('Review lesson error:', error)
    return NextResponse.json({ error: 'Your review could not be saved. Please try again.' }, { status: 500 })
  }
}
