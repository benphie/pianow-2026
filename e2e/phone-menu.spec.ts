import { expect, test } from '@playwright/test'
import { signUpAsAnyone, waitForHydration } from './helpers'

// Phones get the ☰ menu, which must offer the same account pages as the Account menu
test.use({ viewport: { width: 390, height: 844 } })

async function openPhoneMenu(page: import('@playwright/test').Page) {
  await page.goto('/')
  const menuButton = page.locator('#header-mobile-menu-btn')
  await waitForHydration(menuButton)
  await menuButton.click()
  return page.getByRole('dialog')
}

test('an admin finds the admin pages in the phone menu', async ({ page }) => {
  await signUpAsAnyone(page)
  // The test server has no admin, so the account details say this member is one
  await page.route('**/api/auth/me', async route => {
    const { user } = await (await route.fetch()).json()
    await route.fulfill({ json: { user: { ...user, role: 'admin' } } })
  })

  const menu = await openPhoneMenu(page)
  await expect(menu.getByRole('button', { name: 'My lessons' })).toBeVisible()
  await expect(menu.getByRole('button', { name: 'Teacher applications' })).toBeVisible()
  await menu.getByRole('button', { name: 'Schedule live classes' }).click()

  await expect(page).toHaveURL(/\/admin\/live-classes$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a member sees their own pages in the phone menu but no admin pages', async ({ page }) => {
  await signUpAsAnyone(page)

  const menu = await openPhoneMenu(page)
  await expect(menu.getByRole('button', { name: 'My lessons' })).toBeVisible()
  await expect(menu.getByRole('button', { name: 'Teacher applications' })).toHaveCount(0)
  await expect(menu.getByRole('button', { name: 'Schedule live classes' })).toHaveCount(0)
})
