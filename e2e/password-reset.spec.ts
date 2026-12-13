import { expect, test } from '@playwright/test'
import { waitForHydration } from './helpers'

test('Forgot password? on the login page leads to the reset request form', async ({ page }) => {
  await page.goto('/auth/login')
  await waitForHydration(page.locator('#email'))

  await page.getByRole('link', { name: 'Forgot password?' }).click()

  await expect(page).toHaveURL('/auth/forgot-password')
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible()
})

test('the reset form points to the phone number while email is not set up', async ({ page }) => {
  await page.goto('/auth/forgot-password')
  await waitForHydration(page.locator('#email'))

  await page.fill('#email', 'someone@test.dev')
  await page.getByRole('button', { name: 'Email me a reset link' }).click()

  await expect(page.getByRole('alert').filter({ hasText: "Email password reset isn't available yet" })).toContainText('0769397959')
})

test('a reset page opened without a link explains what to do', async ({ page }) => {
  await page.goto('/auth/reset-password')

  await expect(page.getByText('This reset link has expired or was already used. Ask for a new one.')).toBeVisible()
  await page.getByRole('link', { name: 'Ask for a new link' }).click()
  await expect(page).toHaveURL('/auth/forgot-password')
})

test('the new password has to be typed the same twice', async ({ page }) => {
  await page.goto('/auth/reset-password?token=made-up-token-that-is-long-enough')
  await waitForHydration(page.locator('#password'))

  await page.fill('#password', 'a-brand-new-passphrase')
  await page.fill('#confirm-password', 'a-different-passphrase')
  await page.getByRole('button', { name: 'Save new password' }).click()

  await expect(page.getByText("The two passwords don't match.")).toBeVisible()
})

test('a link the server refuses shows how to get a new one', async ({ page }) => {
  await page.goto('/auth/reset-password?token=made-up-token-that-is-long-enough')
  await waitForHydration(page.locator('#password'))

  await page.fill('#password', 'a-brand-new-passphrase')
  await page.fill('#confirm-password', 'a-brand-new-passphrase')
  await page.getByRole('button', { name: 'Save new password' }).click()

  await expect(page.getByText('This reset link has expired or was already used. Ask for a new one.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ask for a new link' })).toBeVisible()
})

test('the login page confirms a password was just changed', async ({ page }) => {
  await page.goto('/auth/login?reset=done')

  await expect(page.getByText('Password changed. Log in with your new password.')).toBeVisible()
})
