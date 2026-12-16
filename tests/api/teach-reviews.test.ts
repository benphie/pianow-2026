import { randomUUID } from 'crypto'
import { describe, expect, it, vi } from 'vitest'
import { GET as teaching } from '@/app/api/teach/route'
import * as reviews from '@/lib/reviews'
import { apiRequest, makeTeacher } from '../helpers'

const teachingPage = async (token: string) => {
  const res = await teaching(apiRequest('/api/teach', { token }))
  return { status: res.status, body: await res.json() }
}

async function reviewed(teacherId: string, rating: number, comment?: string) {
  await reviews.createReview({ bookingId: randomUUID(), teacherId, studentId: randomUUID(), studentName: 'Sarah', rating, comment })
  // Reviews are listed newest first, by the time they were saved
  await new Promise(resolve => setTimeout(resolve, 2))
}

describe('a teacher’s own reviews on the Teaching page', () => {
  it('gives the average of every review and the five newest', async () => {
    const { token, profile } = await makeTeacher()
    for (const rating of [3, 4, 5, 5, 4, 5]) await reviewed(profile.id, rating, `Rated ${rating}`)

    const { status, body } = await teachingPage(token)

    expect(status).toBe(200)
    expect(body.rating).toEqual({ average: 4.3, count: 6 })
    expect(body.reviews.map((review: { comment: string }) => review.comment)).toEqual([
      'Rated 5', 'Rated 4', 'Rated 5', 'Rated 5', 'Rated 4',
    ])
  })

  it('gives no rating before the first review', async () => {
    const { token } = await makeTeacher()

    const { body } = await teachingPage(token)

    expect(body.rating).toBeNull()
    expect(body.reviews).toEqual([])
  })

  it('still loads the lessons when reviews cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { token } = await makeTeacher()
    vi.spyOn(reviews, 'getTeacherReviews').mockRejectedValueOnce(new Error('connection lost'))

    const { status, body } = await teachingPage(token)

    expect(status).toBe(200)
    expect(body.bookings).toEqual([])
    expect(body.reviews).toBeUndefined()
  })
})
