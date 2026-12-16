import { Children, type ReactNode } from "react"
import { formatLessonDate, formatUgx, LESSON_TYPE_LABELS, lessonStartsAt } from "@/lib/lesson-pricing"
import type { BookingStatus, LessonBooking } from "@/lib/types"

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Waiting for the teacher",
  confirmed: "Accepted",
  declined: "Declined",
  cancelled: "Cancelled",
  completed: "Done",
}

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
  confirmed: "bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100",
  declined: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
  completed: "bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-100",
}

// One lesson: when, where, how much, its status, and whatever actions the page offers
export function BookingCard({ booking, title, details = [], children }: {
  booking: LessonBooking
  title: string
  details?: string[]
  children?: ReactNode
}) {
  // A request nobody answered before the lesson time is no longer waiting
  const unanswered = booking.status === "pending" && lessonStartsAt(booking.date, booking.time) <= Date.now()
  const label = unanswered ? "Not answered" : STATUS_LABELS[booking.status]
  const style = unanswered ? statusStyle.declined : statusStyle[booking.status]

  return (
    <li className="rounded-lg border border-border p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="mt-1">
            {formatLessonDate(booking.date)} at {booking.time} · {booking.durationMinutes} minutes
          </p>
          <p className="text-muted-foreground">
            {LESSON_TYPE_LABELS[booking.lessonType]} · {formatUgx(booking.price)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${style}`}>{label}</span>
      </div>
      {details.filter(Boolean).length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {details.filter(Boolean).map(line => (
            <li key={line} className="whitespace-pre-line">{line}</li>
          ))}
        </ul>
      )}
      {Children.toArray(children).length > 0 && <div className="mt-4 flex flex-wrap gap-3">{children}</div>}
    </li>
  )
}
