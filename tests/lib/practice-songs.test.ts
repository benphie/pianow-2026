import { describe, expect, it } from 'vitest'
import { PRACTICE_KEYS, PRACTICE_SONGS, keyForLetter } from '@/lib/practice-songs'

describe('the practice keyboard', () => {
  it('runs from middle C up to the E above the next C', () => {
    const notes = PRACTICE_KEYS.map(key => key.note)
    expect(notes[0]).toBe('C4')
    expect(notes.at(-1)).toBe('E5')
    expect(PRACTICE_KEYS.filter(key => !key.isBlack)).toHaveLength(10)
    expect(PRACTICE_KEYS.filter(key => key.isBlack)).toHaveLength(7)
  })

  it('plays white keys from the middle row of a computer keyboard and black keys from the row above', () => {
    expect(keyForLetter('a')?.note).toBe('C4')
    expect(keyForLetter(';')?.note).toBe('E5')
    expect(keyForLetter('w')?.note).toBe('C#4')
    expect(keyForLetter('P')?.note).toBe('D#5')
    expect(keyForLetter('z')).toBeUndefined()
  })
})

describe('practice songs', () => {
  it('offers the four songs', () => {
    expect(PRACTICE_SONGS.map(song => song.title)).toEqual([
      'Mary Had a Little Lamb',
      'Twinkle Twinkle Little Star',
      'Ode to Joy',
      'Für Elise (opening)',
    ])
  })

  it('only uses notes the keyboard has, with a length for each', () => {
    const notes = new Set(PRACTICE_KEYS.map(key => key.note))
    for (const song of PRACTICE_SONGS) {
      expect(song.notes.length).toBeGreaterThan(10)
      for (const note of song.notes) {
        expect(notes.has(note.note), `${song.title} uses ${note.note}`).toBe(true)
        expect(note.beats).toBeGreaterThan(0)
      }
    }
  })

  it('starts Mary Had a Little Lamb on Mi Re Do Re', () => {
    expect(PRACTICE_SONGS[0].notes.slice(0, 4).map(note => note.note)).toEqual(['E4', 'D4', 'C4', 'D4'])
  })
})
