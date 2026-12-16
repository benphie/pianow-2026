// The practice keyboard and the songs it can guide. All songs are old enough to be free to use.

import { midiToFrequency } from './piano'

export interface PracticeKey {
  note: string
  label: string
  spokenName: string
  frequency: number
  isBlack: boolean
  letter: string // The computer key that plays it
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const SOLFA: Record<string, string> = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Ti' }

// Middle row for white keys, the row above for black keys, as on a piano keyboard laid flat
const WHITE_LETTERS = 'asdfghjkl;'
const BLACK_LETTERS = 'wetyuop'

// Middle C (60) up to E5 (76)
export const PRACTICE_KEYS: PracticeKey[] = (() => {
  let white = 0
  let black = 0
  return Array.from({ length: 17 }, (_, i) => {
    const midi = 60 + i
    const name = NAMES[midi % 12]
    const octave = Math.floor(midi / 12) - 1
    const isBlack = name.includes('#')
    const letter = isBlack ? BLACK_LETTERS[black++] : WHITE_LETTERS[white++]
    return {
      note: `${name}${octave}`,
      label: isBlack ? `${name[0]}♯` : SOLFA[name],
      spokenName: isBlack ? `${name[0]} sharp ${octave}` : `${SOLFA[name]} (${name}${octave})`,
      frequency: midiToFrequency(midi),
      isBlack,
      letter,
    }
  })
})()

export function keyForLetter(letter: string): PracticeKey | undefined {
  const lower = letter.toLowerCase()
  return PRACTICE_KEYS.find(key => key.letter === lower)
}

export interface SongNote {
  note: string
  beats: number
}

export interface PracticeSong {
  title: string
  composer: string
  level: 'First steps' | 'Beginner' | 'Improver'
  bpm: number
  notes: SongNote[]
}

// "E4 D4 C4:2" means E4 and D4 for one beat each, then C4 for two
const song = (written: string): SongNote[] =>
  written
    .trim()
    .split(/\s+/)
    .map(part => {
      const [note, beats] = part.split(':')
      return { note, beats: beats ? Number(beats) : 1 }
    })

export const PRACTICE_SONGS: PracticeSong[] = [
  {
    title: 'Mary Had a Little Lamb',
    composer: 'Traditional',
    level: 'First steps',
    bpm: 100,
    notes: song('E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4'),
  },
  {
    title: 'Twinkle Twinkle Little Star',
    composer: 'Traditional',
    level: 'First steps',
    bpm: 100,
    notes: song(`C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2
      G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2
      C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2`),
  },
  {
    title: 'Ode to Joy',
    composer: 'Ludwig van Beethoven',
    level: 'Beginner',
    bpm: 108,
    notes: song(`E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2
      E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2`),
  },
  {
    title: 'Für Elise (opening)',
    composer: 'Ludwig van Beethoven',
    level: 'Improver',
    bpm: 72,
    notes: song(`E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5
      C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 G#4:0.5 B4:0.5 C5:1.5
      E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5
      C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 C5:0.5 B4:0.5 A4:2`),
  },
]
