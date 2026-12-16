"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { apiClient, LiveClassView } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { addNotification } from "@/lib/notifications"

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

// Class times are shown in Uganda time, wherever the visitor is
function formatClassTime(startsAt: string) {
  return new Date(startsAt).toLocaleString("en-GB", {
    timeZone: "Africa/Kampala",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function seatsText(liveClass: LiveClassView) {
  if (liveClass.capacity === null) return `${liveClass.seatsTaken} ${liveClass.seatsTaken === 1 ? "seat" : "seats"} taken`
  return `${liveClass.seatsTaken} of ${liveClass.capacity} seats taken`
}

export default function LivePage() {
  const { user } = useAuth()
  const [classes, setClasses] = useState<LiveClassView[] | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    apiClient
      .getLiveClasses()
      .then(({ classes }) => setClasses(classes))
      .catch(() => setProblem("Live classes couldn't be loaded. Refresh the page to try again."))
  }, [])

  async function changeSeat(liveClass: LiveClassView, reserve: boolean) {
    setBusy(liveClass.id)
    setProblem(null)
    try {
      const { liveClass: updated } = reserve
        ? await apiClient.reserveLiveClassSeat(liveClass.id)
        : await apiClient.giveUpLiveClassSeat(liveClass.id)
      setClasses(current => current?.map(item => (item.id === updated.id ? updated : item)) ?? null)
      if (reserve) {
        addNotification({
          type: "lesson",
          title: "Seat reserved",
          message: `${updated.title}, ${formatClassTime(updated.startsAt)}`,
          href: "/live",
        })
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const isFull = (liveClass: LiveClassView) => liveClass.capacity !== null && liveClass.seatsTaken >= liveClass.capacity

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Live classes</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Free classes you join online. Reserve a seat to get the link. Times are Uganda time.
      </p>
      {user?.role === "admin" && (
        <Link href="/admin/live-classes" className={`mt-4 inline-block ${textLink}`}>
          Schedule a class
        </Link>
      )}

      {problem && (
        <p role="alert" className="mt-6 text-red-700 dark:text-red-400">
          {problem}
        </p>
      )}
      {classes === null && !problem && <p className="mt-10 text-muted-foreground">Loading…</p>}

      {classes?.length === 0 && (
        <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">Nothing is scheduled yet</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Live classes will be listed here once they&apos;re planned. Until then, you can learn from the video lessons at
            your own pace.
          </p>
          <Button asChild size="lg" className="mt-8 h-12 px-6 text-base">
            <Link href="/lessons">Browse lessons</Link>
          </Button>
        </div>
      )}

      {classes && classes.length > 0 && (
        <ul className="mt-10 grid max-w-4xl gap-6">
          {classes.map(liveClass => (
            <li key={liveClass.id} className="rounded-lg border border-border p-6">
              <h2 className="text-2xl font-semibold">{liveClass.title}</h2>
              <p className="mt-1 font-medium">
                {formatClassTime(liveClass.startsAt)} · {liveClass.durationMinutes} minutes · with {liveClass.hostName}
              </p>
              {liveClass.description && <p className="mt-3 max-w-2xl leading-relaxed">{liveClass.description}</p>}
              <p className="mt-3 text-sm text-muted-foreground">{seatsText(liveClass)}</p>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                {liveClass.reserved ? (
                  <>
                    <span className="font-medium text-green-700 dark:text-green-400">You have a seat.</span>
                    {liveClass.joinUrl && (
                      <Button asChild>
                        <a href={liveClass.joinUrl} target="_blank" rel="noopener noreferrer">
                          Join the class
                        </a>
                      </Button>
                    )}
                    <Button variant="outline" disabled={busy === liveClass.id} onClick={() => changeSeat(liveClass, false)}>
                      Give up my seat
                    </Button>
                  </>
                ) : isFull(liveClass) ? (
                  <span className="font-medium">This class is full.</span>
                ) : (
                  <Button disabled={busy === liveClass.id} onClick={() => changeSeat(liveClass, true)}>
                    Reserve a free seat<span className="sr-only"> for {liveClass.title}</span>
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
