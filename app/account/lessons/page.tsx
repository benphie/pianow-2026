"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BookingCard } from "@/components/lessons/booking-card"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import { lessonStartsAt } from "@/lib/lesson-pricing"
import type { LessonBooking } from "@/lib/types"

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

type MyBooking = LessonBooking & { reviewed?: boolean }

// Shown under a lesson the teacher marked as done, until the student rates it
function ReviewForm({ booking, onDone }: { booking: MyBooking; onDone: () => void }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setProblem(null)
    try {
      await apiClient.reviewLesson(booking.id, { rating, comment })
      onDone()
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Your review could not be saved. Please try again.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3 border-t border-border pt-4">
      <fieldset>
        <legend className="font-medium">How was your lesson with {booking.teacherName}?</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {[1, 2, 3, 4, 5].map(stars => (
            <label key={stars} className="flex items-center gap-2">
              <input
                type="radio"
                name={`rating-${booking.id}`}
                required
                checked={rating === stars}
                onChange={() => setRating(stars)}
                className="h-4 w-4"
              />
              {stars} {stars === 1 ? "star" : "stars"}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block font-medium">
        Comment <span className="font-normal text-muted-foreground">(optional, shown on the teacher&apos;s profile with your first name)</span>
        <textarea
          maxLength={1000}
          rows={2}
          value={comment}
          onChange={event => setComment(event.target.value)}
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
        />
      </label>
      {problem && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {problem}
        </p>
      )}
      <Button type="submit" disabled={saving || rating === 0}>
        {saving ? "Saving…" : "Send review"}
      </Button>
    </form>
  )
}

const isUpcoming = (booking: LessonBooking) =>
  (booking.status === "pending" || booking.status === "confirmed") && lessonStartsAt(booking.date, booking.time) > Date.now()

export default function MyLessonsPage() {
  const [bookings, setBookings] = useState<MyBooking[] | null>(null)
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
              <BookingCard key={booking.id} booking={booking} title={`With ${booking.teacherName}`}>
                {booking.status === "completed" && booking.reviewed === false && booking.teacherId && (
                  <ReviewForm
                    booking={booking}
                    onDone={() =>
                      setBookings(current => current?.map(item => (item.id === booking.id ? { ...item, reviewed: true } : item)) ?? null)
                    }
                  />
                )}
                {booking.status === "completed" && booking.reviewed && (
                  <p className="text-sm text-muted-foreground">Thanks for your review.</p>
                )}
              </BookingCard>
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
