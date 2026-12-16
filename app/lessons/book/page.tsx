"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import { formatUgx, LESSON_LENGTHS, LESSON_TYPE_LABELS, lessonPrice, todayInUganda } from "@/lib/lesson-pricing"
import type { LessonType, Teacher } from "@/lib/types"

const DAY_MS = 24 * 60 * 60 * 1000
const field = "mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-base"
const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

function NotBookable({ message }: { message: string }) {
  return (
    <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
      <p role="alert" className="text-lg leading-relaxed">{message}</p>
      <Link href="/teachers" className={`mt-6 inline-block ${textLink}`}>
        See teachers
      </Link>
    </div>
  )
}

export default function BookLessonPage() {
  // undefined while loading, null when the teacher can't be booked
  const [teacher, setTeacher] = useState<Teacher | null | undefined>(undefined)
  const [loadProblem, setLoadProblem] = useState<string | null>(null)
  const [lessonType, setLessonType] = useState<LessonType | "">("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [minutes, setMinutes] = useState<number>(60)
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [goal, setGoal] = useState("")
  const [notes, setNotes] = useState("")
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("teacher")
    if (!id) {
      setLoadProblem("Choose a teacher to book a lesson with.")
      return
    }
    apiClient
      .getTeachers()
      .then(({ teachers }) => {
        const found = (teachers as Teacher[]).find(candidate => candidate.id === id)
        const bookable = found && found.acceptingBookings && found.hourlyRate ? found : null
        setTeacher(bookable)
        if (bookable?.lessonTypes.length === 1) setLessonType(bookable.lessonTypes[0])
      })
      .catch(() => setLoadProblem("The teacher couldn't be loaded. Refresh the page to try again."))
  }, [])

  if (loadProblem) return <Page><NotBookable message={loadProblem} /></Page>
  if (teacher === undefined) return <Page><p className="mt-10 text-muted-foreground">Loading…</p></Page>
  if (teacher === null) return <Page><NotBookable message="This teacher isn't taking bookings right now." /></Page>

  const rates = { hourlyRate: teacher.hourlyRate!, travelFee: teacher.travelFee }
  const price = lessonType ? lessonPrice(rates, minutes, lessonType) : null

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSending(true)
    setProblem(null)
    try {
      await apiClient.requestLesson({
        teacherId: teacher!.id,
        lessonType,
        date,
        time,
        durationMinutes: minutes,
        address: lessonType === "home" ? address : undefined,
        contactPhone: phone,
        goal,
        notes,
      })
      window.location.assign("/account/lessons?requested=1")
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Your request could not be sent. Please try again.")
      setSending(false)
    }
  }

  return (
    <Page name={teacher.name}>
      <form onSubmit={handleSubmit} className="mt-8 grid max-w-2xl gap-6">
        <fieldset>
          <legend className="font-medium">Where</legend>
          <div className="mt-2 grid gap-2">
            {teacher.lessonTypes.map(type => (
              <label key={type} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="lessonType"
                  value={type}
                  required
                  checked={lessonType === type}
                  onChange={() => setLessonType(type)}
                  className="h-4 w-4"
                />
                {LESSON_TYPE_LABELS[type]}
                {type === "home" && teacher.travelFee > 0 && ` (travel fee ${formatUgx(teacher.travelFee)})`}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="font-medium">
            Date
            <input
              type="date"
              required
              value={date}
              min={todayInUganda()}
              max={todayInUganda(Date.now() + 90 * DAY_MS)}
              onChange={event => setDate(event.target.value)}
              className={field}
            />
          </label>
          <label className="font-medium">
            Start time (Uganda time)
            <input type="time" required step={900} value={time} onChange={event => setTime(event.target.value)} className={field} />
          </label>
          <label className="font-medium">
            Length
            <select value={minutes} onChange={event => setMinutes(Number(event.target.value))} className={field}>
              {LESSON_LENGTHS.map(length => (
                <option key={length} value={length}>
                  {length} minutes
                </option>
              ))}
            </select>
          </label>
        </div>

        {lessonType === "home" && (
          <label className="font-medium">
            Address for the lesson
            <input required maxLength={300} value={address} onChange={event => setAddress(event.target.value)} className={field} />
          </label>
        )}

        <label className="font-medium">
          Phone number the teacher can call
          <input
            type="tel"
            required
            autoComplete="tel"
            maxLength={20}
            value={phone}
            onChange={event => setPhone(event.target.value)}
            className={field}
          />
        </label>

        <label className="font-medium">
          What do you want to learn? <span className="font-normal text-muted-foreground">(optional)</span>
          <input
            maxLength={200}
            placeholder="For example: play hymns for church"
            value={goal}
            onChange={event => setGoal(event.target.value)}
            className={field}
          />
        </label>

        <label className="font-medium">
          Anything else the teacher should know? <span className="font-normal text-muted-foreground">(optional)</span>
          <textarea
            maxLength={1000}
            rows={3}
            value={notes}
            onChange={event => setNotes(event.target.value)}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
          />
        </label>

        <div className="rounded-lg border border-border p-5">
          <p className="text-lg font-semibold">{price === null ? "Choose where to see the price" : `Price: ${formatUgx(price)}`}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Nothing is paid on Pianow. If {teacher.name} accepts, you pay them directly.
          </p>
        </div>

        {problem && (
          <p role="alert" className="text-red-700 dark:text-red-400">
            {problem}
          </p>
        )}

        <Button type="submit" size="lg" disabled={sending} className="h-12 w-fit px-6 text-base">
          {sending ? "Sending…" : "Send request"}
        </Button>
      </form>
    </Page>
  )
}

function Page({ name, children }: { name?: string; children: React.ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">{name ? `Book a lesson with ${name}` : "Book a lesson"}</h1>
      {children}
    </div>
  )
}
