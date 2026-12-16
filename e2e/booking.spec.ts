import { expect, test } from '@playwright/test'
import { signUpAsAnyone, waitForHydration } from './helpers'

// The test server has no teachers, so a teacher's answers are stood in here; tests/api covers the real ones
const joseph = {
  id: 'teacher-joseph',
  userId: 'user-joseph',
  name: 'Joseph Okello',
  bio: 'Church pianist.',
  specialties: ['Piano'],
  education: [],
  certifications: [],
  rating: 0,
  totalStudents: 0,
  area: 'Ntinda',
  lessonTypes: ['home', 'online'],
  hourlyRate: 40000,
  travelFee: 10000,
  acceptingBookings: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

const nextWeek = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

test('a student asks a teacher for a lesson at home and sees the price first', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.route('**/api/teachers', route => route.fulfill({ json: { teachers: [joseph] } }))
  let sent: Record<string, unknown> | null = null
  await page.route('**/api/bookings', async route => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent = route.request().postDataJSON()
    await route.fulfill({ status: 201, json: { booking: { id: 'booking-1' } } })
  })

  await page.goto('/lessons/book?teacher=teacher-joseph')
  await expect(page.getByRole('heading', { name: 'Book a lesson with Joseph Okello' })).toBeVisible()
  await waitForHydration(page.getByRole('button', { name: 'Send request' }))

  await page.getByLabel("At the student's home").check()
  await page.getByLabel('Date').fill(nextWeek())
  await page.getByLabel('Start time (Uganda time)').fill('10:00')
  await page.getByLabel('Address for the lesson').fill('Plot 4, Ntinda Road')
  await page.getByLabel('Phone number the teacher can call').fill('0700 123456')
  await expect(page.getByText('Price: UGX 50,000')).toBeVisible()
  await page.getByLabel('Length').selectOption('30')
  await expect(page.getByText('Price: UGX 30,000')).toBeVisible()
  await page.getByRole('button', { name: 'Send request' }).click()

  await expect(page).toHaveURL('/account/lessons?requested=1')
  await expect(page.getByRole('status')).toContainText('Your request was sent.')
  expect(sent).toMatchObject({
    teacherId: 'teacher-joseph',
    lessonType: 'home',
    date: nextWeek(),
    time: '10:00',
    durationMinutes: 30,
    address: 'Plot 4, Ntinda Road',
    contactPhone: '0700 123456',
  })
})

test('a teacher who is not taking bookings cannot be booked', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.route('**/api/teachers', route => route.fulfill({ json: { teachers: [{ ...joseph, acceptingBookings: false }] } }))

  await page.goto('/lessons/book?teacher=teacher-joseph')

  await expect(page.getByRole('alert').filter({ hasText: "This teacher isn't taking bookings right now." })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send request' })).toHaveCount(0)
})

test('a new member has no lessons and is not shown the teaching page', async ({ page }) => {
  await signUpAsAnyone(page)

  await page.goto('/account/lessons')
  await expect(page.getByRole('heading', { name: "You haven't booked a lesson yet" })).toBeVisible()

  await page.goto('/teach')
  await expect(page.getByText('This page is for Pianow teachers.')).toBeVisible()
})

test('a teacher accepts a request and sees how to reach the student', async ({ page }) => {
  await signUpAsAnyone(page)
  const request = {
    id: 'booking-1',
    studentId: 'user-sarah',
    studentName: 'Sarah Nakato',
    studentEmail: 'sarah@test.dev',
    teacherId: joseph.id,
    teacherName: joseph.name,
    lessonType: 'online',
    date: nextWeek(),
    time: '16:00',
    durationMinutes: 60,
    price: 40000,
    contactPhone: '0772 000111',
    goal: 'Play hymns for church',
    status: 'pending',
    createdAt: '2026-01-01T00:00:00Z',
  }
  await page.route('**/api/teach', route => route.fulfill({ json: { teacher: joseph, bookings: [request] } }))
  await page.route('**/api/bookings/booking-1', route =>
    route.fulfill({ json: { booking: { ...request, studentEmail: undefined, status: 'confirmed' } } })
  )

  await page.goto('/teach')
  await expect(page.getByText('Phone: 0772 000111')).toBeVisible()
  await expect(page.getByText('Email: sarah@test.dev')).toBeVisible()
  await expect(page.getByLabel('Area you teach in')).toHaveValue('Ntinda')
  await waitForHydration(page.getByRole('button', { name: 'Accept' }))

  await page.getByRole('button', { name: 'Accept' }).click()

  await expect(page.getByText('No requests are waiting.')).toBeVisible()
  await expect(page.getByText('Accepted', { exact: true })).toBeVisible()
  await expect(page.getByText('Email: sarah@test.dev')).toBeVisible()
})

test('a student rates a lesson the teacher marked as done', async ({ page }) => {
  await signUpAsAnyone(page)
  const done = {
    id: 'booking-9',
    studentId: 'me',
    studentName: 'Smoke Tester',
    teacherId: joseph.id,
    teacherName: joseph.name,
    lessonType: 'online',
    date: '2026-01-05',
    time: '10:00',
    durationMinutes: 60,
    price: 40000,
    contactPhone: '0700 123456',
    status: 'completed',
    createdAt: '2026-01-01T00:00:00Z',
    reviewed: false,
  }
  await page.route('**/api/bookings', route => route.fulfill({ json: { bookings: [done] } }))
  let sent: Record<string, unknown> | null = null
  await page.route('**/api/bookings/booking-9/review', async route => {
    sent = route.request().postDataJSON()
    await route.fulfill({ status: 201, json: { review: {} } })
  })

  await page.goto('/account/lessons')
  const send = page.getByRole('button', { name: 'Send review' })
  await waitForHydration(send)
  await expect(send).toBeDisabled()

  await page.getByLabel('4 stars').check()
  await page.getByLabel(/Comment/).fill('Clear and patient.')
  await send.click()

  await expect(page.getByText('Thanks for your review.')).toBeVisible()
  expect(sent).toEqual({ rating: 4, comment: 'Clear and patient.' })
})

test('a teacher sees their rating and newest reviews on the Teaching page', async ({ page }) => {
  await signUpAsAnyone(page)
  const reviews = [
    { id: 'r1', bookingId: 'b1', teacherId: joseph.id, studentId: 'u1', studentName: 'Sarah', rating: 5, comment: 'Patient and clear.', createdAt: '2026-12-01T10:00:00Z' },
    { id: 'r2', bookingId: 'b2', teacherId: joseph.id, studentId: 'u2', studentName: 'Peter', rating: 4, createdAt: '2026-11-01T10:00:00Z' },
  ]
  await page.route('**/api/teach', route =>
    route.fulfill({ json: { teacher: joseph, bookings: [], rating: { average: 4.5, count: 2 }, reviews } })
  )

  await page.goto('/teach')

  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Your reviews' }) })
  await expect(section.getByRole('img', { name: 'Rated 4.5 out of 5 from 2 reviews' })).toBeVisible()
  await expect(section.getByText('4.5 · 2 reviews')).toBeVisible()
  await expect(section.getByRole('img', { name: '5 out of 5 stars' })).toBeVisible()
  await expect(section.getByText('Patient and clear.')).toBeVisible()
  await expect(section.getByRole('link', { name: 'See your public profile' })).toHaveAttribute('href', `/teachers/${joseph.id}`)
})

test('a teacher with no reviews yet is told how they come in', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.route('**/api/teach', route => route.fulfill({ json: { teacher: joseph, bookings: [], rating: null, reviews: [] } }))

  await page.goto('/teach')

  await expect(page.getByText('No reviews yet. Students can review a lesson once you mark it as done.')).toBeVisible()
})
