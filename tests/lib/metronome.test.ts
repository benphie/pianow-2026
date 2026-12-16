import { describe, expect, it } from 'vitest'
import { BEATS_PER_BAR, MAX_BPM, MIN_BPM, planClicks, recordTap, tempoFromTaps, tempoName } from '@/lib/metronome'

describe('tap tempo', () => {
  it('needs at least two taps', () => {
    expect(tempoFromTaps([])).toBeNull()
    expect(tempoFromTaps([1000])).toBeNull()
  })

  it('turns the time between taps into beats per minute', () => {
    expect(tempoFromTaps([0, 500, 1000, 1500])).toBe(120)
    expect(tempoFromTaps([0, 1000])).toBe(60)
  })

  it('averages the gaps, so one uneven tap does not throw it off', () => {
    expect(tempoFromTaps([0, 480, 1000, 1520])).toBe(118)
  })

  it('stays within what the metronome can play', () => {
    expect(tempoFromTaps([0, 100])).toBe(MAX_BPM)
    expect(tempoFromTaps([0, 1900])).toBe(MIN_BPM)
  })

  it('starts again after a pause of more than 2 seconds', () => {
    expect(recordTap([0, 500, 1000], 3500)).toEqual([3500])
  })

  it('keeps only the last 5 taps', () => {
    expect(recordTap([0, 500, 1000, 1500, 2000], 2500)).toEqual([500, 1000, 1500, 2000, 2500])
  })
})

describe('the metronome', () => {
  it('counts the beats in each bar of the time signatures it offers', () => {
    expect(BEATS_PER_BAR).toEqual({ '2/4': 2, '3/4': 3, '4/4': 4, '6/8': 6 })
  })

  it('names the tempo the way musicians do', () => {
    expect(tempoName(50)).toBe('Largo (very slow)')
    expect(tempoName(100)).toBe('Andante (walking pace)')
    expect(tempoName(180)).toBe('Presto (very fast)')
  })
})

describe('scheduling clicks', () => {
  it('books the clicks due soon, counting beats in the bar', () => {
    const { clicks, plan } = planClicks({ nextAt: 1, count: 3 }, 0.5, 0.25, 4, 1)

    expect(clicks).toEqual([
      { at: 1, beat: 3 },
      { at: 1.25, beat: 0 },
    ])
    expect(plan).toEqual({ nextAt: 1.5, count: 5 })
  })

  it('skips clicks it missed while the page was busy instead of playing them all at once', () => {
    const { clicks } = planClicks({ nextAt: 1, count: 0 }, 5, 0.5, 4)

    expect(clicks.length).toBe(1)
    expect(clicks[0].at).toBeGreaterThanOrEqual(5)
  })
})
