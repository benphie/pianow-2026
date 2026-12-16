"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BookingCard } from "@/components/lessons/booking-card"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import { lessonStartsAt } from "@/lib/lesson-pricing"
import type { LessonBooking } from "@/lib/types"

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

const isUpcoming = (booking: LessonBooking) =>
  (booking.status === "pending" || booking.status === "confirmed") && lessonStartsAt(booking.date, booking.time) > Date.now()

export default function MyLessonsPage() {
  const [bookings, setBookings] = useState<LessonBooking[] | null>(null)
  const [justRequested, setJustRequested] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    setJustRequested(new URLSearchParams(window.location.search).get("requested") === "1")
    apiClient
      .getMyLessons()
      .then(({ bookings }) => setBookings(bookings))
      .catch(() => setProblem("Your lessons couldn't be loaded. Refresh the page to try again."))
  }, [])

  async function cancel(booking: LessonBooking) {
    if (!window.confirm("Cancel this lesson?")) return
    setBusy(booking.id)
    setProblem(null)
    try {
      const { booking: updated } = await apiClient.changeLesson(booking.id, "cancel")
      setBookings(current => current?.map(item => (item.id === updated.id ? updated : item)) ?? null)
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The lesson could not be cancelled. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const upcoming = bookings?.filter(isUpcoming) ?? []
  const earlier = (bookings?.filter(booking => !isUpcoming(booking)) ?? []).reverse()

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">My lessons</h1>

      {justRequested && (
        <p role="status" className="mt-6 max-w-2xl rounded-lg bg-green-50 p-4 text-green-900 dark:bg-green-950/40 dark:text-green-100">
          Your request was sent. The teacher will accept or decline it, and the answer will show here.
        </p>
      )}
      {problem && (
        <p role="alert" className="mt-6 text-red-700 dark:text-red-400">
          {problem}
        </p>
      )}

      {bookings === null && !problem && <p className="mt-10 text-muted-foreground">Loading…</p>}

      {bookings?.length === 0 && (
        <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
          <h2 className="text-2xl font-semibold">You haven&apos;t booked a lesson yet</h2>
          <p className="mt-3 text-lg text-muted-foreground">Find a teacher near you, or one who teaches online.</p>
          <Button asChild size="lg" className="mt-6 h-12 px-6 text-base">
            <Link href="/teachers">Find a teacher</Link>
          </Button>
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl font-semibold">Coming up</h2>
          <ul className="mt-4 space-y-4">
            {upcoming.map(booking => (
              <BookingCard
                key={booking.id}
                booking={booking}
                title={`With ${booking.teacherName}`}
                details={[
                  booking.status === "confirmed" ? `Pay ${booking.teacherName} directly for this lesson.` : "",
                  booking.address ? `Address: ${booking.address}` : "",
                  booking.goal ? `Goal: ${booking.goal}` : "",
                ]}
              >
                <Button variant="outline" disabled={busy === booking.id} onClick={() => cancel(booking)}>
                  Cancel lesson
                </Button>
              </BookingCard>
            ))}
          </ul>
        </section>
      )}

      {earlier.length > 0 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-semibold">Earlier</h2>
          <ul className="mt-4 space-y-4">
            {earlier.map(booking => (
              <BookingCard key={booking.id} booking={booking} title={`With ${booking.teacherName}`} />
            ))}
          </ul>
        </section>
      )}

      {bookings && bookings.length > 0 && (
        <p className="mt-12">
          <Link href="/teachers" className={textLink}>
            Book another lesson
          </Link>
        </p>
      )}
    </div>
  )
}
