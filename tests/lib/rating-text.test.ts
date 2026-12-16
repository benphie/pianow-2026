import { describe, expect, it } from 'vitest'
import { ratingText, summarizeRatings } from '@/lib/rating-text'

describe('summarizeRatings', () => {
  it('averages the ratings to one decimal place and counts them', () => {
    expect(summarizeRatings([5, 4])).toEqual({ average: 4.5, count: 2 })
    expect(summarizeRatings([5, 4, 4])).toEqual({ average: 4.3, count: 3 })
  })

  it('gives nothing when there are no ratings', () => {
    expect(summarizeRatings([])).toBeNull()
  })
})

it('writes a rating out in words', () => {
  expect(ratingText({ average: 5, count: 1 })).toBe('Rated 5 out of 5 from 1 review')
})
