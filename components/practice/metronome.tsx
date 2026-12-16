"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { BEATS_PER_BAR, clampBpm, ClickPlan, MAX_BPM, MIN_BPM, planClicks, recordTap, tempoFromTaps, tempoName, TimeSignature } from "@/lib/metronome"
import { getAudioContext, playClick } from "@/lib/piano"

// Clicks are put on the audio clock a little ahead, so they stay steady even when the page is busy
const LOOK_AHEAD_S = 0.1
const CHECK_EVERY_MS = 25

export function Metronome() {
  const [bpm, setBpm] = useState(100)
  const [signature, setSignature] = useState<TimeSignature>("4/4")
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState<number | null>(null)
  const [taps, setTaps] = useState<number[]>([])

  // The scheduler reads these while running, so changes apply at the next click
  const bpmRef = useRef(bpm)
  const beatsRef = useRef<number>(BEATS_PER_BAR[signature])
  bpmRef.current = bpm
  beatsRef.current = BEATS_PER_BAR[signature]

  useEffect(() => {
    if (!running) return
    const context = getAudioContext()
    if (!context) return

    let plan: ClickPlan = { nextAt: context.currentTime + 0.05, count: 0 }
    const timers: number[] = []
    const interval = window.setInterval(() => {
      const due = planClicks(plan, context.currentTime, 60 / bpmRef.current, beatsRef.current, LOOK_AHEAD_S)
      plan = due.plan
      for (const click of due.clicks) {
        playClick(click.at, click.beat === 0)
        timers.push(window.setTimeout(() => setBeat(click.beat), Math.max(0, (click.at - context.currentTime) * 1000)))
      }
    }, CHECK_EVERY_MS)

    return () => {
      window.clearInterval(interval)
      timers.forEach(timer => window.clearTimeout(timer))
      setBeat(null)
    }
  }, [running])

  function tap() {
    const next = recordTap(taps, performance.now())
    setTaps(next)
    const tempo = tempoFromTaps(next)
    if (tempo) setBpm(tempo)
  }

  return (
    <section aria-labelledby="metronome-heading" className="rounded-lg border border-border p-6">
      <h2 id="metronome-heading" className="text-2xl font-semibold">Metronome</h2>

      <div className="mt-4 flex items-end gap-3">
        <output htmlFor="bpm" className="text-6xl font-semibold tabular-nums" aria-live="polite">
          {bpm}
        </output>
        <span className="pb-2 text-muted-foreground">beats a minute · {tempoName(bpm)}</span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Button variant="outline" size="icon" aria-label="Slower" onClick={() => setBpm(current => clampBpm(current - 1))}>
          −
        </Button>
        <label htmlFor="bpm" className="sr-only">
          Beats a minute
        </label>
        <input
          id="bpm"
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={event => setBpm(Number(event.target.value))}
          className="w-full accent-purple-700"
        />
        <Button variant="outline" size="icon" aria-label="Faster" onClick={() => setBpm(current => clampBpm(current + 1))}>
          +
        </Button>
      </div>

      <div aria-hidden="true" className="mt-6 flex gap-2">
        {Array.from({ length: BEATS_PER_BAR[signature] }, (_, i) => (
          <span
            key={i}
            className={`h-4 flex-1 rounded-full transition-colors duration-75 ${
              beat === i ? (i === 0 ? "bg-gold-400" : "bg-purple-600") : "bg-muted"
            }`}
          />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button size="lg" className="h-12 min-w-44 px-6 text-base" onClick={() => setRunning(current => !current)}>
          {running ? "Stop metronome" : "Start metronome"}
        </Button>
        <Button size="lg" variant="outline" className="h-12 px-6 text-base" onClick={tap}>
          Tap tempo
        </Button>
        <label className="flex items-center gap-2 font-medium">
          Time
          <select
            value={signature}
            onChange={event => setSignature(event.target.value as TimeSignature)}
            className="h-12 rounded-md border border-input bg-background px-3 text-base"
          >
            {Object.keys(BEATS_PER_BAR).map(option => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Tap the button in time with the music to set the speed.</p>
    </section>
  )
}
