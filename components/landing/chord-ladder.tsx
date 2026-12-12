'use client'

import { useEffect, useRef, useState } from 'react'
import { midiToFrequency, playNote } from '@/lib/piano'

interface Chord {
  name: string
  spelled: string
  midi: number[]
}

interface Stage {
  title: string
  text: string
  chords: Chord[]
}

const STAGES: Stage[] = [
  {
    title: 'First notes',
    text: 'Name the keys, count a rhythm and get through your first piano lesson.',
    chords: [{ name: 'One note', spelled: 'C', midi: [60] }],
  },
  {
    title: 'Chords',
    text: 'Beginner chords, major scales and your first chord progressions.',
    chords: [{ name: 'C major', spelled: 'C, E and G', midi: [60, 64, 67] }],
  },
  {
    title: 'Jazz',
    text: 'Jazz piano for absolute beginners, then your first steps in improvising.',
    chords: [{ name: 'D minor 9', spelled: 'D, F, A, C and E', midi: [50, 53, 57, 60, 64] }],
  },
  {
    title: 'Gospel',
    text: 'Gospel chords, passing chords and new harmony for songs you already know.',
    chords: [
      { name: 'G7 altered', spelled: 'G, B, E flat, F and A flat', midi: [55, 59, 63, 65, 68] },
      { name: 'C major 9', spelled: 'C, G, B, D and E', midi: [48, 55, 59, 62, 64] },
    ],
  },
]

const CHORD_SECONDS = 1.3
const LOWEST = 48
const WHITE_IN_OCTAVE = [0, 2, 4, 5, 7, 9, 11]
const KEY_WIDTH = 50

const WHITE_KEYS = [0, 1].flatMap(octave => WHITE_IN_OCTAVE.map(step => LOWEST + octave * 12 + step))
const BLACK_KEYS = [0, 1].flatMap(octave =>
  [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]].map(([step, line]) => ({
    midi: LOWEST + octave * 12 + step,
    x: (octave * 7 + line) * KEY_WIDTH,
  }))
)

function Keys({ lit }: { lit: number[] }) {
  return (
    <svg viewBox="0 0 700 250" className="w-full" aria-hidden="true">
      {WHITE_KEYS.map((midi, i) => (
        <path
          key={midi}
          d={`M${i * KEY_WIDTH + 1} 0h${KEY_WIDTH - 2}v242a7 7 0 0 1-7 7h${-(KEY_WIDTH - 16)}a7 7 0 0 1-7-7z`}
          className={`transition-colors duration-150 ${lit.includes(midi) ? 'fill-gold-400' : 'fill-white'}`}
        />
      ))}
      {BLACK_KEYS.map(({ midi, x }) => (
        <path
          key={midi}
          d={`M${x - 15} 0h30v146a6 6 0 0 1-6 6h-18a6 6 0 0 1-6-6z`}
          className={`stroke-purple-950 transition-colors duration-150 ${lit.includes(midi) ? 'fill-gold-500' : 'fill-purple-900'}`}
          strokeWidth={3}
        />
      ))}
    </svg>
  )
}

export function ChordLadder() {
  const [stageIndex, setStageIndex] = useState(0)
  const [chordIndex, setChordIndex] = useState(0)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  function play(index: number) {
    clearTimers()
    setStageIndex(index)
    setChordIndex(0)
    STAGES[index].chords.forEach((chord, i) => {
      const isLast = i === STAGES[index].chords.length - 1
      chord.midi.forEach(midi =>
        playNote(midiToFrequency(midi), {
          delay: i * CHORD_SECONDS,
          length: isLast ? 2.8 : CHORD_SECONDS + 0.2,
          loudness: 0.3 / Math.sqrt(chord.midi.length),
        })
      )
      if (i > 0) timers.current.push(window.setTimeout(() => setChordIndex(i), i * CHORD_SECONDS * 1000))
    })
  }

  const chord = STAGES[stageIndex].chords[chordIndex]

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-14">
      <div className="rounded-md bg-purple-950 p-4 sm:p-6 lg:order-2 lg:col-span-7">
        <Keys lit={chord.midi} />
        <p aria-live="polite" className="mt-4 flex flex-wrap items-baseline gap-x-4 text-white">
          <span className="font-display text-2xl font-semibold sm:text-3xl">{chord.name}</span>
          <span className="text-purple-200">{chord.spelled}</span>
        </p>
      </div>

      <ul className="lg:col-span-5">
        {STAGES.map((stage, i) => {
          const isChosen = i === stageIndex
          return (
            <li key={stage.title}>
              <button
                type="button"
                onClick={() => play(i)}
                aria-pressed={isChosen}
                className={`w-full rounded-sm border-l-4 py-3 pl-5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 ${
                  isChosen ? 'border-gold-400' : 'border-purple-100 hover:border-purple-300'
                }`}
              >
                <span
                  className={`block font-display text-3xl font-semibold sm:text-4xl ${
                    isChosen ? 'text-purple-950' : 'text-purple-500'
                  }`}
                >
                  {stage.title}
                </span>
                <span className="mt-1 block leading-relaxed text-purple-900">{stage.text}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
