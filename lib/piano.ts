// Notes and sound for the playable keyboards

export interface PianoKey {
  note: string
  name: string
  spokenName: string
  frequency: number
}

export interface WhiteKey extends PianoKey {
  solfa: string
}

// MIDI numbers: 60 is middle C and 69 is the A that orchestras tune to
export const midiToFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

const white = (solfa: string, note: string, midi: number): WhiteKey => {
  const name = `${solfa} (${note})`
  return { solfa, note, name, spokenName: name, frequency: midiToFrequency(midi) }
}

const black = (after: number, letter: string, octave: number, midi: number): PianoKey & { after: number } => ({
  after,
  note: `${letter}#${octave}`,
  name: `${letter}♯${octave}`,
  spokenName: `${letter} sharp ${octave}`,
  frequency: midiToFrequency(midi),
})

// One octave up from middle C. The white keys carry their tonic sol-fa names.
export const WHITE_KEYS: WhiteKey[] = [
  white('Do', 'C4', 60),
  white('Re', 'D4', 62),
  white('Mi', 'E4', 64),
  white('Fa', 'F4', 65),
  white('Sol', 'G4', 67),
  white('La', 'A4', 69),
  white('Ti', 'B4', 71),
  white('Do', 'C5', 72),
]

// Each black key sits on the line after white key number `after`
export const BLACK_KEYS = [
  black(0, 'C', 4, 61),
  black(1, 'D', 4, 63),
  black(3, 'F', 4, 66),
  black(4, 'G', 4, 68),
  black(5, 'A', 4, 70),
]

let sharedContext: AudioContext | null = null

// Browsers only allow sound after a tap or key press, so call this from one
export function playNote(frequency: number, { delay = 0, length = 1.6, loudness = 0.3 } = {}) {
  const AudioContextClass =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return

  sharedContext ??= new AudioContextClass()
  const context = sharedContext
  if (context.state === 'suspended') void context.resume()

  const start = context.currentTime + delay
  const volume = context.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.exponentialRampToValueAtTime(loudness, start + 0.01)
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length)
  volume.connect(context.destination)

  // The note plus a quieter octave above gives a soft, piano-like tone
  for (const [multiple, level] of [[1, 1], [2, 0.25]]) {
    const tone = context.createOscillator()
    const toneVolume = context.createGain()
    tone.type = 'triangle'
    tone.frequency.value = frequency * multiple
    toneVolume.gain.value = level
    tone.connect(toneVolume).connect(volume)
    tone.start(start)
    tone.stop(start + length + 0.1)
  }
}
