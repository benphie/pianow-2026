// Emails the other person when a lesson request is made or answered. Runs after the response is sent,
// and does nothing when email isn't set up, so a mail problem never stops a booking.

import { isEmailConfigured, sendNoticeEmail } from './email'
import { formatLessonDate, formatUgx, LESSON_TYPE_LABELS } from './lesson-pricing'
import { getTeachers, getUserById } from './supabase-db'
import type { LessonBooking } from './types'

export type BookingEvent = 'requested' | 'accepted' | 'declined' | 'cancelledByTeacher' | 'cancelledByStudent'

const when = (booking: LessonBooking) =>
  `${booking.durationMinutes}-minute lesson on ${formatLessonDate(booking.date)} at ${booking.time} (${LESSON_TYPE_LABELS[booking.lessonType]})`

export async function sendBookingNotice(event: BookingEvent, booking: LessonBooking, site: string): Promise<void> {
  if (!isEmailConfigured()) return

  try {
    const toTeacher = event === 'requested' || event === 'cancelledByStudent'
    let to: string | undefined
    if (toTeacher) {
      const teacher = (await getTeachers()).find(candidate => candidate.id === booking.teacherId)
      to = teacher ? (await getUserById(teacher.userId))?.email : undefined
    } else {
      to = (await getUserById(booking.studentId))?.email
    }
    if (!to) return

    const studentPage = `${site}/account/lessons`
    const teacherPage = `${site}/teach`
    const notices: Record<BookingEvent, { subject: string; lines: string[]; link: string }> = {
      requested: {
        subject: `New lesson request from ${booking.studentName}`,
        lines: [`${booking.studentName} asked for a ${when(booking)}.`, 'Accept or decline it on your teaching page.'],
        link: teacherPage,
      },
      accepted: {
        subject: `${booking.teacherName} accepted your lesson`,
        lines: [
          `${booking.teacherName} accepted your ${when(booking)}.`,
          `Pay ${booking.teacherName} ${formatUgx(booking.price)} directly for the lesson.`,
        ],
        link: studentPage,
      },
      declined: {
        subject: `${booking.teacherName} can't take your lesson`,
        lines: [`${booking.teacherName} declined your ${when(booking)}.`, 'You can ask another teacher, or pick a different time.'],
        link: studentPage,
      },
      cancelledByTeacher: {
        subject: `${booking.teacherName} cancelled your lesson`,
        lines: [`${booking.teacherName} cancelled your ${when(booking)}.`],
        link: studentPage,
      },
      cancelledByStudent: {
        subject: `${booking.studentName} cancelled a lesson`,
        lines: [`${booking.studentName} cancelled their ${when(booking)}.`],
        link: teacherPage,
      },
    }

    await sendNoticeEmail({ to, ...notices[event] })
  } catch (error) {
    console.error(`Could not send the ${event} email for lesson ${booking.id}:`, error)
  }
}
