import { expect, test } from '@playwright/test'
import { signUpAsAnyone, waitForHydration } from './helpers'

test('a song is played one lit-up key at a time, from the screen or a computer keyboard', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.goto('/practice')
  await waitForHydration(page.getByRole('button', { name: 'Play demo' }))

  // Mary Had a Little Lamb starts Mi Re Do
  await expect(page.getByText('Note 1 of 26: Mi (E4)')).toBeVisible()
  await page.getByRole('button', { name: 'Play Re (D4)' }).click()
  await expect(page.getByText('That was Re (D4). Try Mi (E4).')).toBeVisible()

  await page.getByRole('button', { name: 'Play Mi (E4)' }).click()
  await expect(page.getByText('Note 2 of 26: Re (D4)')).toBeVisible()
  await page.keyboard.press('s')
  await expect(page.getByText('Note 3 of 26: Do (C4)')).toBeVisible()

  await page.getByRole('button', { name: 'Ode to Joy' }).click()
  await expect(page.getByText('Note 1 of 30: Mi (E4)')).toBeVisible()
})

test('the metronome starts and stops, and tapping sets its speed', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.goto('/practice')
  const start = page.getByRole('button', { name: 'Start metronome' })
  await waitForHydration(start)

  await start.click()
  await expect(page.getByRole('button', { name: 'Stop metronome' })).toBeVisible()
  await page.getByRole('button', { name: 'Stop metronome' }).click()

  const tap = page.getByRole('button', { name: 'Tap tempo' })
  for (let i = 0; i < 4; i++) {
    await tap.click()
    await page.waitForTimeout(500)
  }
  const bpm = Number(await page.locator('output[for="bpm"]').textContent())
  expect(bpm).toBeGreaterThan(90)
  expect(bpm).toBeLessThan(130)

  await page.getByRole('button', { name: 'Faster' }).click()
  await expect(page.locator('output[for="bpm"]')).toHaveText(String(bpm + 1))
})
