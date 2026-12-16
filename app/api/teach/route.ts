import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { getTeacherBookings } from '@/lib/bookings'
import { getTeachers, getUserById, updateTeacherLessonDetails } from '@/lib/supabase-db'
import { lessonDetailsInput, parseBody } from '@/lib/validation'
import { summarizeRatings } from '@/lib/rating-text'
import { getTeacherReviews } from '@/lib/reviews'

export const dynamic = 'force-dynamic'

// The signed-in person's teacher profile, or the response to send when they have none
async function ownTeacher(request: NextRequest) {
  const auth = await requireUser(request)
  if (auth.response) return { response: auth.response }

  const teacher = (await getTeachers()).find(candidate => candidate.userId === auth.user.id)
  if (!teacher) return { response: NextResponse.json({ error: "You don't have a teacher profile." }, { status: 403 }) }
  return { teacher }
}

// The teacher's average rating and newest reviews. Without them the page is still useful, so a failure only leaves them out.
async function ownReviews(teacherId: string) {
  try {
    const reviews = await getTeacherReviews(teacherId)
    return { rating: summarizeRatings(reviews.map(review => review.rating)), reviews: reviews.slice(0, 5) }
  } catch (error) {
    console.error('Could not load reviews for the Teaching page:', error)
    return {}
  }
}

// The teacher's lesson details and every lesson asked of them, with each student's email
export async function GET(request: NextRequest) {
  try {
    const own = await ownTeacher(request)
    if (own.response) return own.response

    const bookings = await getTeacherBookings(own.teacher.id)
    const emails = new Map<string, string | undefined>()
    for (const studentId of new Set(bookings.map(booking => booking.studentId))) {
      emails.set(studentId, (await getUserById(studentId))?.email)
    }

    return NextResponse.json({
      teacher: own.teacher,
      bookings: bookings.map(booking => ({ ...booking, studentEmail: emails.get(booking.studentId) })),
      ...(await ownReviews(own.teacher.id)),
    })
  } catch (error) {
    console.error('Teaching page error:', error)
    return NextResponse.json({ error: 'Your lessons could not be loaded. Please try again.' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const own = await ownTeacher(request)
    if (own.response) return own.response

    const parsed = await parseBody(request, lessonDetailsInput)
    if (parsed.response) return parsed.response

    return NextResponse.json({ teacher: await updateTeacherLessonDetails(own.teacher.id, parsed.data) })
  } catch (error) {
    console.error('Save lesson details error:', error)
    return NextResponse.json({ error: 'Your lesson details could not be saved. Please try again.' }, { status: 500 })
  }
}
