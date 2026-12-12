import { expect, Locator, Page } from '@playwright/test'

// Typing or clicking before React attaches to the page would be lost
export async function waitForHydration(element: Locator) {
  await expect
    .poll(() => element.evaluate(node => Object.keys(node).some(key => key.startsWith('__reactProps'))))
    .toBe(true)
}

export async function signUp(page: Page, email: string, password: string) {
  await page.goto('/auth/signup')
  await waitForHydration(page.locator('#name'))
  await page.fill('#name', 'Smoke Tester')
  await page.fill('#signup-email', email)
  await page.fill('#password', password)
  await page.fill('#confirm-password', password)
  await page.check('#terms')
  await page.getByRole('button', { name: 'Create Account' }).click()
  // Saving a password is slow on purpose, and a full page load follows it
  await expect(page).toHaveURL('/', { timeout: 15_000 })
}

// For tests that need to be logged in but don't care as whom
export const signUpAsAnyone = (page: Page) =>
  signUp(page, `member-${Date.now()}-${Math.random().toString(36).slice(2)}@test.dev`, 'correct-horse-battery')
