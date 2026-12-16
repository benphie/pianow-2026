"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { getAudioContext, playNote } from "@/lib/piano"
import { keyForLetter, PRACTICE_KEYS, PRACTICE_SONGS, PracticeKey } from "@/lib/practice-songs"

const WHITE = PRACTICE_KEYS.filter(key => !key.isBlack)
const WHITE_WIDTH = 100 / WHITE.length
// Each black key sits on the line after the white key before it
const blackPosition = (key: PracticeKey) =>
  PRACTICE_KEYS.slice(0, PRACTICE_KEYS.indexOf(key)).filter(other => !other.isBlack).length * WHITE_WIDTH

const FOCUS = "focus-visible:z-20 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[6px] focus-visible:outline-purple-600"

const byNote = (note: string) => PRACTICE_KEYS.find(key => key.note === note)!

export function SongKeyboard() {
  const [songIndex, setSongIndex] = useState(0)
  const [position, setPosition] = useState(0)
  const [pressed, setPressed] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [playingDemo, setPlayingDemo] = useState(false)
  const timers = useRef<number[]>([])
  // The demo's notes go through this, so stopping can silence the ones already booked to play
  const demoOutput = useRef<GainNode | null>(null)

  const song = PRACTICE_SONGS[songIndex]
  const finished = position === song.notes.length
  const nextKey = finished || playingDemo ? null : byNote(song.notes[position].note)

  const stopTimers = () => {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current = []
    const output = demoOutput.current
    demoOutput.current = null
    if (output) {
      const now = output.context.currentTime
      output.gain.setValueAtTime(output.gain.value, now)
      output.gain.linearRampToValueAtTime(0, now + 0.05)
      window.setTimeout(() => output.disconnect(), 100)
    }
  }
  useEffect(() => stopTimers, [])

  function light(note: string, ms: number) {
    setPressed(note)
    timers.current.push(window.setTimeout(() => setPressed(now => (now === note ? null : now)), ms))
  }

  function press(key: PracticeKey) {
    if (playingDemo) return
    playNote(key.frequency)
    light(key.note, 220)
    if (!nextKey) return
    if (key.note === nextKey.note) {
      const next = position + 1
      setPosition(next)
      setMessage(next === song.notes.length ? "Well done! You played the whole song." : null)
    } else {
      setMessage(`That was ${key.spokenName}. Try ${nextKey.spokenName}.`)
    }
  }

  // Keys on a computer keyboard play the notes, except while typing in a box
  const pressRef = useRef(press)
  pressRef.current = press
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement
      if (target.closest("input, select, textarea, [contenteditable]")) return
      const key = keyForLetter(event.key)
      if (!key) return
      event.preventDefault()
      pressRef.current(key)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function chooseSong(index: number) {
    stopTimers()
    setPlayingDemo(false)
    setSongIndex(index)
    setPosition(0)
    setMessage(null)
    setPressed(null)
  }

  function playDemo() {
    stopTimers()
    const context = getAudioContext()
    if (!context) return
    const output = context.createGain()
    output.connect(context.destination)
    demoOutput.current = output
    setPlayingDemo(true)
    setMessage(null)
    const secondsPerBeat = 60 / song.bpm
    let at = 0
    for (const note of song.notes) {
      const key = byNote(note.note)
      const length = note.beats * secondsPerBeat
      playNote(key.frequency, { delay: at, length: Math.max(0.4, length * 1.2), output })
      timers.current.push(window.setTimeout(() => light(key.note, length * 900), at * 1000))
      at += length
    }
    timers.current.push(
      window.setTimeout(() => {
        setPlayingDemo(false)
        setPosition(0)
      }, at * 1000 + 300)
    )
  }

  function stopDemo() {
    stopTimers()
    setPlayingDemo(false)
    setPressed(null)
  }

  const keyStyle = (key: PracticeKey) => {
    if (pressed === key.note) return key.isBlack ? "bg-gold-400" : "bg-gold-200"
    if (nextKey?.note === key.note) return key.isBlack ? "bg-purple-500 ring-4 ring-gold-400" : "bg-purple-100 ring-4 ring-inset ring-purple-500"
    return key.isBlack ? "bg-purple-950 hover:bg-purple-900" : "bg-[#FFFEFA] hover:bg-purple-50"
  }

  return (
    <section aria-labelledby="songs-heading" className="rounded-lg border border-border p-6">
      <h2 id="songs-heading" className="text-2xl font-semibold">Practice songs</h2>
      <p className="mt-1 text-muted-foreground">
        Pick a song and play the key that lights up. On a computer you can use the keys A to ; for white notes and the row above for black ones.
      </p>

      <div role="group" aria-label="Songs" className="mt-4 flex flex-wrap gap-2">
        {PRACTICE_SONGS.map((option, index) => (
          <Button
            key={option.title}
            variant={index === songIndex ? "default" : "outline"}
            aria-pressed={index === songIndex}
            onClick={() => chooseSong(index)}
          >
            {option.title}
          </Button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <p>
          <span className="font-semibold">{song.title}</span> · {song.composer} · {song.level}
        </p>
        <p aria-live="polite" className="text-muted-foreground">
          {finished ? "Finished" : playingDemo ? "Listening…" : `Note ${position + 1} of ${song.notes.length}: ${nextKey?.spokenName}`}
        </p>
      </div>

      <div className="relative mt-4 h-48 select-none overflow-hidden rounded-md border-t-4 border-gold-400 bg-purple-950 sm:h-56">
        <div className="flex h-full">
          {WHITE.map(key => (
            <button
              key={key.note}
              type="button"
              aria-label={`Play ${key.spokenName}`}
              onClick={() => press(key)}
              className={`flex flex-1 flex-col items-center justify-end border-r border-purple-950/25 pb-3 text-purple-950 transition-colors duration-100 last:border-r-0 ${keyStyle(key)} ${FOCUS}`}
            >
              <span className="text-sm font-semibold">{key.label}</span>
              <span className="hidden text-xs uppercase text-purple-700 sm:block">{key.letter}</span>
            </button>
          ))}
        </div>
        {PRACTICE_KEYS.filter(key => key.isBlack).map(key => (
          <button
            key={key.note}
            type="button"
            aria-label={`Play ${key.spokenName}`}
            onClick={() => press(key)}
            style={{ left: `${blackPosition(key)}%`, width: `${WHITE_WIDTH * 0.6}%` }}
            className={`absolute top-0 h-[58%] -translate-x-1/2 rounded-b-md transition-colors duration-100 ${keyStyle(key)} ${FOCUS}`}
          />
        ))}
      </div>

      <p aria-live="polite" className="mt-3 min-h-6 font-medium">
        {message}
      </p>

      <div className="mt-2 flex flex-wrap gap-3">
        {playingDemo ? (
          <Button variant="outline" onClick={stopDemo}>
            Stop
          </Button>
        ) : (
          <Button variant="outline" onClick={playDemo}>
            Play demo
          </Button>
        )}
        <Button variant="outline" onClick={() => chooseSong(songIndex)} disabled={position === 0 && !playingDemo}>
          Start again
        </Button>
      </div>
    </section>
  )
}
