// Tempo helpers for the practice metronome

export const MIN_BPM = 40
export const MAX_BPM = 220

export const BEATS_PER_BAR = { '2/4': 2, '3/4': 3, '4/4': 4, '6/8': 6 } as const
export type TimeSignature = keyof typeof BEATS_PER_BAR

const TAP_RESET_MS = 2000
const TAPS_KEPT = 5

export const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)))

// Adds a tap made at `now` (milliseconds). A pause of more than 2 seconds starts a new count.
export function recordTap(taps: number[], now: number): number[] {
  const last = taps.at(-1)
  if (last === undefined || now - last > TAP_RESET_MS) return [now]
  return [...taps, now].slice(-TAPS_KEPT)
}

// The tempo of the taps, from the average gap between them
export function tempoFromTaps(taps: number[]): number | null {
  if (taps.length < 2) return null
  const averageGap = (taps.at(-1)! - taps[0]) / (taps.length - 1)
  return clampBpm(60_000 / averageGap)
}

export function tempoName(bpm: number): string {
  if (bpm < 60) return 'Largo (very slow)'
  if (bpm < 76) return 'Adagio (slow)'
  if (bpm < 108) return 'Andante (walking pace)'
  if (bpm < 120) return 'Moderato (moderate)'
  if (bpm < 168) return 'Allegro (fast)'
  return 'Presto (very fast)'
}

export interface ClickPlan {
  nextAt: number // When the next click is due, in seconds on the audio clock
  count: number // Clicks so far
}

// The clicks due before `now + lookAhead`, and where to carry on from.
// After a stall (a busy phone, or a tab coming back to the front) the missed clicks are skipped,
// because booking them all at once would play them as one burst.
export function planClicks(
  plan: ClickPlan,
  now: number,
  secondsPerBeat: number,
  beatsPerBar: number,
  lookAhead = 0.1
): { clicks: Array<{ at: number; beat: number }>; plan: ClickPlan } {
  let { nextAt, count } = plan
  if (nextAt < now) nextAt = now + 0.05
  const clicks: Array<{ at: number; beat: number }> = []
  while (nextAt < now + lookAhead) {
    clicks.push({ at: nextAt, beat: count % beatsPerBar })
    nextAt += secondsPerBeat
    count++
  }
  return { clicks, plan: { nextAt, count } }
}
