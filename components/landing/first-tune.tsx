'use client'

import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { AuthLink } from '@/components/auth/auth-link'
import { BLACK_KEYS, midiToFrequency, PianoKey, playNote, WHITE_KEYS } from '@/lib/piano'
import { SheetMusic } from './sheet-music'
import { TUNE } from './tune'

const SECONDS_PER_BEAT = 0.5

// On a computer, this row of letters plays the white keys
const LETTERS = 'asdfghjk'

const OCTAVE = WHITE_KEYS.slice(0, 7)
const TOP_KEY = WHITE_KEYS[7]

// The second octave, shown where there is room for it
const UPPER_WHITE = OCTAVE.map((key, i) => {
  const frequency = key.frequency * 2
  const note = key.note.replace('4', '5')
  return { ...key, note, name: `${key.solfa} (${note})`, spokenName: `${key.solfa} (${note})`, frequency, i }
})
const UPPER_BLACK = BLACK_KEYS.map((key, i) => ({
  ...key,
  note: key.note.replace('4', '5'),
  name: key.name.replace('4', '5'),
  spokenName: key.spokenName.replace('4', '5'),
  frequency: midiToFrequency([73, 75, 78, 80, 82][i]),
}))

const FOCUS = 'focus-visible:z-20 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[6px] focus-visible:outline-purple-600'

export function FirstTune() {
  const [position, setPosition] = useState(0)
  const [pressed, setPressed] = useState<string | null>(null)
  const [missed, setMissed] = useState<string | null>(null)
  const [isPlayingBack, setIsPlayingBack] = useState(false)
  const timers = useRef<number[]>([])

  const isFinished = position === TUNE.length
  const nextKey = isFinished || isPlayingBack ? null : WHITE_KEYS[TUNE[position].step]

  const clearTimers = () => {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  function light(note: string, milliseconds: number) {
    setPressed(note)
    timers.current.push(window.setTimeout(() => setPressed(now => (now === note ? null : now)), milliseconds))
  }

  function press(key: PianoKey) {
    if (isPlayingBack) return
    playNote(key.frequency)
    light(key.note, 220)
    if (!nextKey) return

    const isRight = key.note === nextKey.note
    setMissed(isRight ? null : key.name)
    if (isRight) setPosition(position + 1)
  }

  function playBack() {
    clearTimers()
    setIsPlayingBack(true)
    setPosition(0)
    let beat = 0
    TUNE.forEach((note, i) => {
      const at = beat * SECONDS_PER_BEAT
      const length = note.beats * SECONDS_PER_BEAT
      const key = WHITE_KEYS[note.step]
      playNote(key.frequency, { delay: at, length: length + 0.5 })
      timers.current.push(
        window.setTimeout(() => {
          setPosition(i + 1)
          light(key.note, length * 850)
        }, at * 1000)
      )
      beat += note.beats
    })
    timers.current.push(window.setTimeout(() => setIsPlayingBack(false), beat * SECONDS_PER_BEAT * 1000))
  }

  function startAgain() {
    clearTimers()
    setPressed(null)
    setMissed(null)
    setPosition(0)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    const key = WHITE_KEYS[LETTERS.indexOf(event.key.toLowerCase())]
    if (key) press(key)
  }

  let status = 'Start with Mi, the gold key.'
  if (isPlayingBack) status = 'This is how it sounds in time.'
  else if (isFinished) status = 'That was Ode to Joy. You played every note.'
  else if (missed) status = `That was ${missed}. The gold key is ${nextKey?.solfa}.`
  else if (position > 0) status = `Next is ${nextKey?.solfa}.`

  const whiteKey = (key: (typeof WHITE_KEYS)[number], className = '') => {
    const isNext = nextKey?.note === key.note
    const isDown = pressed === key.note
    return (
      <button
        key={key.note}
        type="button"
        aria-label={`Play ${key.spokenName}`}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true })
          press(key)
        }}
        className={`relative flex flex-1 touch-manipulation flex-col items-center justify-end rounded-b-md border-x border-purple-950/20 pb-3 text-purple-950 transition-[background-color,transform] duration-100 sm:pb-5 ${
          isDown ? 'translate-y-1 bg-gold-400' : isNext ? 'bg-gold-300' : 'bg-white hover:bg-purple-50'
        } ${isNext && position === 0 ? 'motion-safe:animate-key-nudge' : ''} ${FOCUS} ${className}`}
      >
        <span className="text-base font-semibold sm:text-xl">{key.solfa}</span>
        <span className="text-xs text-purple-800 sm:text-sm">{key.note}</span>
      </button>
    )
  }

  const blackKey = (key: (typeof BLACK_KEYS)[number]) => (
    <button
      key={key.note}
      type="button"
      aria-label={`Play ${key.spokenName}`}
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true })
        press(key)
      }}
      style={{ left: `${((key.after + 1) / 7) * 100}%` }}
      className={`absolute top-0 z-10 h-[60%] w-[8.2%] -translate-x-1/2 touch-manipulation rounded-b-md border-x-2 border-b-[6px] border-purple-950 transition-colors duration-100 ${
        pressed === key.note ? 'bg-gold-400' : 'bg-purple-900 hover:bg-purple-800'
      } ${FOCUS} focus-visible:outline-gold-300`}
    />
  )

  return (
    <div onKeyDown={onKeyDown} role="group" aria-label="Play the opening of Ode to Joy">
      <div className="container mx-auto px-4">
        <p className="sr-only">
          The notes are {TUNE.map(note => note.solfa).join(', ')}.
        </p>
        <SheetMusic position={position} />

        <div className="flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2 py-2 sm:min-h-16 sm:py-3">
          <p aria-live="polite" className="text-lg text-gold-200">
            {status}
          </p>
          {isFinished && !isPlayingBack && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white">
              <AuthLink to="signup" className="rounded-sm font-semibold underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-gold-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300">
                Sign up to learn more
              </AuthLink>
              <button type="button" onClick={playBack} className="rounded-sm underline underline-offset-4 hover:text-gold-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300">
                Hear it in time
              </button>
              <button type="button" onClick={startAgain} className="rounded-sm underline underline-offset-4 hover:text-gold-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300">
                Play it again
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex h-52 select-none overflow-hidden border-t-[6px] border-gold-400 bg-purple-950 pb-3 sm:h-64 lg:h-72">
        <div className="relative flex flex-[7]">
          {OCTAVE.map(key => whiteKey(key))}
          {BLACK_KEYS.map(blackKey)}
        </div>
        {whiteKey(TOP_KEY, 'lg:hidden')}
        <div className="relative hidden flex-[7] lg:flex">
          {UPPER_WHITE.map(key => whiteKey(key))}
          {UPPER_BLACK.map(blackKey)}
        </div>
      </div>
    </div>
  )
}
