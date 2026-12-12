"use client"

import { useState } from "react"
import { BLACK_KEYS, PianoKey, playNote, WHITE_KEYS } from "@/lib/piano"

const WHITE_KEY_WIDTH = 100 / WHITE_KEYS.length

export function TryTheKeys() {
  const [pressed, setPressed] = useState<string | null>(null)
  const [lastPlayed, setLastPlayed] = useState<string | null>(null)

  function play(key: PianoKey) {
    playNote(key.frequency)
    setPressed(key.name)
    setLastPlayed(key.name)
    window.setTimeout(() => setPressed(current => (current === key.name ? null : current)), 250)
  }

  const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-400"

  return (
    <div>
      <div className="relative h-44 select-none overflow-hidden rounded-md border-t-4 border-gold-400 bg-purple-950 sm:h-56">
        <div className="flex h-full">
          {WHITE_KEYS.map(key => (
            <button
              key={key.note}
              type="button"
              aria-label={`Play ${key.spokenName}`}
              onClick={() => play(key)}
              className={`flex flex-1 flex-col items-center justify-end border-r border-purple-950/25 pb-3 text-purple-950 transition-colors duration-100 last:border-r-0 ${
                pressed === key.name ? "bg-gold-200" : "bg-[#FFFEFA] hover:bg-purple-50"
              } ${focusRing}`}
            >
              <span className="text-sm font-semibold sm:text-base">{key.solfa}</span>
              <span className="text-xs text-purple-700">{key.note}</span>
            </button>
          ))}
        </div>

        {BLACK_KEYS.map(key => (
          <button
            key={key.name}
            type="button"
            aria-label={`Play ${key.spokenName}`}
            onClick={() => play(key)}
            style={{ left: `${(key.after + 1) * WHITE_KEY_WIDTH}%`, width: `${WHITE_KEY_WIDTH * 0.6}%` }}
            className={`absolute top-0 h-[58%] -translate-x-1/2 rounded-b-md transition-colors duration-100 ${
              pressed === key.name ? "bg-gold-400" : "bg-purple-950 hover:bg-purple-900"
            } ${focusRing}`}
          />
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-6 text-gold-300">
        {lastPlayed ? `That was ${lastPlayed}.` : "Tap a key to hear it."}
      </p>
    </div>
  )
}
