import { expect, test } from '@playwright/test'
import { signUpAsAnyone, waitForHydration } from './helpers'

// The test server has no admin to schedule classes, so the class list is stood in here; tests/api covers the real one
const liveClass = {
  id: 'class-1',
  title: 'Playing hymns by ear',
  description: 'Find the chords without sheet music.',
  hostName: 'Joseph Okello',
  startsAt: '2099-01-05T15:00:00.000Z',
  durationMinutes: 60,
  capacity: 20,
  seatsTaken: 3,
  reserved: false,
}

test('a member reserves a seat and then sees the link to join', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.route('**/api/live-classes', route => route.fulfill({ json: { classes: [liveClass] } }))
  await page.route('**/api/live-classes/class-1/seat', route =>
    route.fulfill({
      json: { liveClass: { ...liveClass, reserved: true, seatsTaken: 4, joinUrl: 'https://meet.google.com/abc-defg-hij' } },
    })
  )

  await page.goto('/live')
  // 15:00 UTC is 6 pm in Uganda
  await expect(page.getByText('Monday 5 January at 18:00 · 60 minutes · with Joseph Okello')).toBeVisible()
  await expect(page.getByText('3 of 20 seats taken')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Join the class' })).toHaveCount(0)
  const reserve = page.getByRole('button', { name: 'Reserve a free seat for Playing hymns by ear' })
  await waitForHydration(reserve)

  await reserve.click()

  await expect(page.getByText('You have a seat.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Join the class' })).toHaveAttribute('href', 'https://meet.google.com/abc-defg-hij')
  await expect(page.getByText('4 of 20 seats taken')).toBeVisible()
})

test('a full class offers no seat', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.route('**/api/live-classes', route =>
    route.fulfill({ json: { classes: [{ ...liveClass, seatsTaken: 20 }] } })
  )

  await page.goto('/live')

  await expect(page.getByText('This class is full.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Reserve a free seat/ })).toHaveCount(0)
})

test('members cannot use the page for scheduling classes', async ({ page }) => {
  await signUpAsAnyone(page)

  await page.goto('/admin/live-classes')

  await expect(page.getByText('Only PIANOW admins can use this page.')).toBeVisible()
})
