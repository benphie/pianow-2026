"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BookingCard } from "@/components/lessons/booking-card"
import { RatingSummaryLine, StarRating } from "@/components/star-rating"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import { formatUgx, LESSON_TYPE_LABELS, LESSON_TYPES, lessonStartsAt, todayInUganda } from "@/lib/lesson-pricing"
import type { TeacherReview } from "@/lib/reviews"
import type { LessonBooking, LessonType, Teacher } from "@/lib/types"

type Booking = LessonBooking & { studentEmail?: string }
type TeachingData = Awaited<ReturnType<typeof apiClient.getTeaching>>
type Action = "accept" | "decline" | "complete" | "cancel"

const field = "mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-base"
const started = (booking: Booking) => lessonStartsAt(booking.date, booking.time) <= Date.now()

function LessonDetailsForm({ teacher, onSaved }: { teacher: Teacher; onSaved: (teacher: Teacher) => void }) {
  const [area, setArea] = useState(teacher.area ?? "")
  const [types, setTypes] = useState<LessonType[]>(teacher.lessonTypes)
  const [rate, setRate] = useState(teacher.hourlyRate ? String(teacher.hourlyRate) : "")
  const [travelFee, setTravelFee] = useState(String(teacher.travelFee))
  const [accepting, setAccepting] = useState(teacher.acceptingBookings)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const { teacher: saved } = await apiClient.saveLessonDetails({
        area,
        lessonTypes: types,
        hourlyRate: rate ? Number(rate) : null,
        travelFee: travelFee ? Number(travelFee) : 0,
        acceptingBookings: accepting,
      })
      onSaved(saved)
      setMessage({ text: "Saved.", ok: true })
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Your details could not be saved.", ok: false })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid max-w-2xl gap-5 rounded-lg border border-border p-6">
      <label className="font-medium">
        Area you teach in
        <input value={area} maxLength={80} placeholder="For example: Ntinda, Kampala" onChange={event => setArea(event.target.value)} className={field} />
      </label>
      <fieldset>
        <legend className="font-medium">Lessons you give</legend>
        <div className="mt-2 grid gap-2">
          {LESSON_TYPES.map(type => (
            <label key={type} className="flex items-center gap-3">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={types.includes(type)}
                onChange={event =>
                  setTypes(current => (event.target.checked ? [...current, type] : current.filter(item => item !== type)))
                }
              />
              {LESSON_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="font-medium">
          Price for one hour (UGX)
          <input type="number" min={1000} step={500} value={rate} onChange={event => setRate(event.target.value)} className={field} />
        </label>
        <label className="font-medium">
          Travel fee for lessons at home (UGX)
          <input type="number" min={0} step={500} value={travelFee} onChange={event => setTravelFee(event.target.value)} className={field} />
        </label>
      </div>
      <label className="flex items-center gap-3 font-medium">
        <input type="checkbox" className="h-4 w-4" checked={accepting} onChange={event => setAccepting(event.target.checked)} />
        Take new lesson requests
      </label>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={saving} className="h-11 w-fit px-6">
        {saving ? "Saving…" : "Save lesson details"}
      </Button>
    </form>
  )
}

export default function TeachPage() {
  const [teacher, setTeacher] = useState<Teacher | null>(null)
  const [reviews, setReviews] = useState<{ rating: TeachingData["rating"]; list: TeacherReview[] } | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [notTeacher, setNotTeacher] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    apiClient
      .getTeaching()
      .then(data => {
        setTeacher(data.teacher)
        setBookings(data.bookings)
        // Left out when reviews couldn't be read
        if (data.reviews) setReviews({ rating: data.rating ?? null, list: data.reviews })
      })
      .catch(error => {
        if ((error as { status?: number }).status === 403) setNotTeacher(true)
        else setProblem("Your lessons couldn't be loaded. Refresh the page to try again.")
      })
  }, [])

  async function act(booking: Booking, action: Action) {
    if (action === "cancel" && !window.confirm("Cancel this lesson? The student will be told.")) return
    setBusy(booking.id)
    setProblem(null)
    try {
      const { booking: updated } = await apiClient.changeLesson(booking.id, action)
      setBookings(current => current.map(item => (item.id === updated.id ? { ...item, ...updated } : item)))
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The lesson could not be updated. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  if (notTeacher) {
    return (
      <Page>
        <p className="mt-8 text-lg">This page is for Pianow teachers.</p>
        <Link href="/teachers/apply" className="mt-4 inline-block font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
          Apply to teach
        </Link>
      </Page>
    )
  }

  const studentDetails = (booking: Booking) => [
    `Student: ${booking.studentName}`,
    `Phone: ${booking.contactPhone}`,
    booking.studentEmail ? `Email: ${booking.studentEmail}` : "",
    booking.address ? `Address: ${booking.address}` : "",
    booking.goal ? `Goal: ${booking.goal}` : "",
    booking.notes ? `Notes: ${booking.notes}` : "",
  ]
  const button = (booking: Booking, action: Action, label: string, variant: "default" | "outline" = "outline") => (
    <Button key={action} variant={variant} disabled={busy === booking.id} onClick={() => act(booking, action)}>
      {label}
    </Button>
  )

  const requests = bookings.filter(booking => booking.status === "pending" && !started(booking))
  const comingUp = bookings.filter(booking => booking.status === "confirmed" && !started(booking))
  const toFinish = bookings.filter(booking => booking.status === "confirmed" && started(booking))
  const earlier = bookings.filter(booking => ![...requests, ...comingUp, ...toFinish].includes(booking)).reverse()
  const month = todayInUganda().slice(0, 7)
  const doneThisMonth = bookings.filter(booking => booking.status === "completed" && booking.date.startsWith(month))
  const earnedThisMonth = doneThisMonth.reduce((total, booking) => total + booking.price, 0)

  const section = (title: string, list: Booking[], actions: (booking: Booking) => React.ReactNode, empty?: string) => (
    <section className="mt-12 max-w-3xl">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {list.length === 0 && empty && <p className="mt-3 text-muted-foreground">{empty}</p>}
      {list.length > 0 && (
        <ul className="mt-4 space-y-4">
          {list.map(booking => (
            <BookingCard key={booking.id} booking={booking} title={booking.studentName} details={studentDetails(booking)}>
              {actions(booking)}
            </BookingCard>
          ))}
        </ul>
      )}
    </section>
  )

  return (
    <Page>
      {problem && (
        <p role="alert" className="mt-6 text-red-700 dark:text-red-400">
          {problem}
        </p>
      )}
      {!teacher && !problem && <p className="mt-10 text-muted-foreground">Loading…</p>}
      {teacher && (
        <>
          <p className="mt-6 max-w-2xl text-lg">
            {doneThisMonth.length} {doneThisMonth.length === 1 ? "lesson" : "lessons"} done this month, worth{" "}
            {formatUgx(earnedThisMonth)}. Students pay you directly.
          </p>

          {reviews && <YourReviews teacherId={teacher.id} rating={reviews.rating} reviews={reviews.list} />}

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Lesson details</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">Students see these on your profile and can book you while you take requests.</p>
            <LessonDetailsForm teacher={teacher} onSaved={setTeacher} />
          </section>

          {section("Requests", requests, booking => [button(booking, "accept", "Accept", "default"), button(booking, "decline", "Decline")], "No requests are waiting.")}
          {section("Coming up", comingUp, booking => button(booking, "cancel", "Cancel lesson"), "No lessons are coming up.")}
          {toFinish.length > 0 && section("Did these lessons happen?", toFinish, booking => button(booking, "complete", "Mark as done", "default"))}
          {earlier.length > 0 && section("Earlier", earlier.slice(0, 30), () => null)}
        </>
      )}
    </Page>
  )
}

function YourReviews({ teacherId, rating, reviews }: { teacherId: string; rating: TeachingData["rating"]; reviews: TeacherReview[] }) {
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-2xl font-semibold">Your reviews</h2>
      {!rating ? (
        <p className="mt-3 text-muted-foreground">No reviews yet. Students can review a lesson once you mark it as done.</p>
      ) : (
        <>
          <RatingSummaryLine summary={rating} className="mt-3 text-lg" starClassName="h-6 w-6" />
          <ul className="mt-4 space-y-4">
            {reviews.map(review => (
              <li key={review.id}>
                <p className="flex flex-wrap items-center gap-x-3 font-semibold">
                  {review.studentName}
                  <StarRating rating={review.rating} className="h-4 w-4" />
                </p>
                {review.comment && <p className="mt-1 whitespace-pre-line leading-relaxed">{review.comment}</p>}
              </li>
            ))}
          </ul>
          <Link href={`/teachers/${teacherId}`} className="mt-4 inline-block font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
            See your public profile
          </Link>
        </>
      )}
    </section>
  )
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Teaching</h1>
      {children}
    </div>
  )
}
