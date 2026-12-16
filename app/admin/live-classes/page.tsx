"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { apiClient, LiveClassView } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { todayInUganda } from "@/lib/lesson-pricing"

const field = "mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-base"

const classTime = (startsAt: string) =>
  new Date(startsAt).toLocaleString("en-GB", {
    timeZone: "Africa/Kampala",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

const blank = { title: "", hostName: "", date: "", time: "", durationMinutes: "60", joinUrl: "", capacity: "", description: "" }

export default function ScheduleLiveClassesPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [form, setForm] = useState(blank)
  const [classes, setClasses] = useState<LiveClassView[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)

  const load = () =>
    apiClient
      .getLiveClasses()
      .then(({ classes }) => setClasses(classes))
      .catch(() => setMessage({ text: "Classes couldn't be loaded. Refresh the page to try again.", ok: false }))

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin])

  const set = (name: keyof typeof blank) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(current => ({ ...current, [name]: event.target.value }))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      await apiClient.scheduleLiveClass({
        title: form.title,
        hostName: form.hostName,
        date: form.date,
        time: form.time,
        durationMinutes: Number(form.durationMinutes),
        joinUrl: form.joinUrl,
        capacity: form.capacity ? Number(form.capacity) : null,
        description: form.description,
      })
      setForm(blank)
      setMessage({ text: "Class scheduled. It's now on the live classes page.", ok: true })
      await load()
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "The class could not be saved.", ok: false })
    } finally {
      setSaving(false)
    }
  }

  async function cancel(liveClass: LiveClassView) {
    if (!window.confirm(`Cancel "${liveClass.title}"? It will disappear from the live classes page.`)) return
    try {
      await apiClient.cancelLiveClass(liveClass.id)
      setClasses(current => current.filter(item => item.id !== liveClass.id))
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "The class could not be cancelled.", ok: false })
    }
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Schedule live classes</h1>

      {!isAdmin ? (
        <p className="mt-6 text-lg text-muted-foreground">Only PIANOW admins can use this page.</p>
      ) : (
        <>
          <p className="mt-4 text-muted-foreground">
            Make the class on YouTube Live or Google Meet first, then paste its link here. Only people who reserve a seat see
            the link. Times are Uganda time.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
            <label className="font-medium">
              Title
              <input required maxLength={120} value={form.title} onChange={set("title")} className={field} />
            </label>
            <label className="font-medium">
              Who is teaching it
              <input required maxLength={100} value={form.hostName} onChange={set("hostName")} className={field} />
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="font-medium">
                Date
                <input type="date" required min={todayInUganda()} value={form.date} onChange={set("date")} className={field} />
              </label>
              <label className="font-medium">
                Start time
                <input type="time" required value={form.time} onChange={set("time")} className={field} />
              </label>
              <label className="font-medium">
                Minutes
                <input type="number" required min={15} max={240} value={form.durationMinutes} onChange={set("durationMinutes")} className={field} />
              </label>
            </div>
            <label className="font-medium">
              Link to join
              <input type="url" required placeholder="https://" maxLength={500} value={form.joinUrl} onChange={set("joinUrl")} className={field} />
            </label>
            <label className="font-medium">
              Most people allowed <span className="font-normal text-muted-foreground">(leave empty for no limit)</span>
              <input type="number" min={1} value={form.capacity} onChange={set("capacity")} className={field} />
            </label>
            <label className="font-medium">
              What the class covers <span className="font-normal text-muted-foreground">(optional)</span>
              <textarea
                maxLength={1000}
                rows={3}
                value={form.description}
                onChange={set("description")}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
              />
            </label>
            {message && (
              <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                {message.text}
              </p>
            )}
            <Button type="submit" disabled={saving} className="h-11 w-fit px-6">
              {saving ? "Saving…" : "Schedule class"}
            </Button>
          </form>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold">Coming up</h2>
            {classes.length === 0 ? (
              <p className="mt-3 text-muted-foreground">No classes are scheduled.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {classes.map(liveClass => (
                  <li key={liveClass.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
                    <div>
                      <p className="font-semibold">{liveClass.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {classTime(liveClass.startsAt)} · {liveClass.seatsTaken} seats taken
                      </p>
                    </div>
                    <Button variant="outline" onClick={() => cancel(liveClass)}>
                      Cancel class<span className="sr-only"> {liveClass.title}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/live" className="mt-6 inline-block font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
              See the live classes page
            </Link>
          </section>
        </>
      )}
    </div>
  )
}
