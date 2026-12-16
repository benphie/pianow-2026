import { expect, test } from '@playwright/test'
import { signUp, signUpAsAnyone, waitForHydration } from './helpers'

const TUNE = ['Mi (E4)', 'Mi (E4)', 'Fa (F4)', 'Sol (G4)', 'Sol (G4)', 'Fa (F4)', 'Mi (E4)', 'Re (D4)']
  .concat(['Do (C4)', 'Do (C4)', 'Re (D4)', 'Mi (E4)', 'Mi (E4)', 'Re (D4)', 'Re (D4)'])

test('a visitor who is not logged in sees the landing page and nothing else', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'Your first tune is fifteen notes long.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Log in' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sign up' }).first()).toBeVisible()

  const links = await page.locator('a').evaluateAll(all => all.map(link => link.getAttribute('href')!))
  expect(links.filter(href => !href.startsWith('/auth/') && !href.startsWith('tel:'))).toEqual([])
  await expect(page.getByRole('button', { name: /Notifications|Search|Shop/ })).toHaveCount(0)

  for (const path of ['/teachers', '/lessons/tracker', '/careers', '/blog', '/lessons', '/account/notifications']) {
    await page.goto(path)
    await expect(page).toHaveURL(`/?redirect=${encodeURIComponent(path)}`)
  }
})

test('a visitor can play the whole tune, and a wrong key does not count', async ({ page }) => {
  await page.goto('/')
  const play = (name: string) => page.getByRole('button', { name: `Play ${name}`, exact: true }).click()
  await waitForHydration(page.getByRole('button', { name: 'Play Mi (E4)' }))

  await play('Do (C4)')
  await expect(page.getByText('That was Do (C4). The gold key is Mi.')).toBeVisible()

  for (const key of TUNE) await play(key)
  await expect(page.getByText('That was Ode to Joy. You played every note.')).toBeVisible()

  await page.getByRole('button', { name: 'Play it again' }).click()
  await expect(page.getByText('Start with Mi, the gold key.')).toBeVisible()
})

test('someone who follows a link to a locked page gets there after signing up', async ({ page }) => {
  await page.goto('/teachers/apply')
  await expect(page.getByText('That page is for members.')).toBeVisible()

  // The destination survives going to the login page first and changing their mind
  await page.getByRole('link', { name: 'Log in' }).first().click()
  await page.getByRole('link', { name: 'Create an account' }).click()
  await expect(page).toHaveURL('/auth/signup?redirect=%2Fteachers%2Fapply')
  await expect(page.getByText('Continue as Guest')).toHaveCount(0)

  await waitForHydration(page.locator('#name'))
  await page.fill('#name', 'Link Follower')
  await page.fill('#signup-email', `link-${Date.now()}@test.dev`)
  await page.fill('#password', 'correct-horse-battery')
  await page.fill('#confirm-password', 'correct-horse-battery')
  await page.check('#terms')
  await page.getByRole('button', { name: 'Create Account' }).click()

  await expect(page).toHaveURL('/teachers/apply')
  await expect(page.getByText('Account Created').first()).toBeVisible()
})

test('logging out locks everything again', async ({ page }) => {
  await signUpAsAnyone(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn to play, one lesson at a time.')

  const menu = page.locator('#header-profile-button')
  await waitForHydration(menu)
  await menu.click()
  await page.getByRole('menuitem', { name: 'Sign Out' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your first tune is fifteen notes long.')
  await page.goto('/lessons')
  await expect(page).toHaveURL('/?redirect=%2Flessons')
})

test('a tap on the login and signup links works while the page is still starting up', async ({ page }) => {
  let startScripts = () => {}
  const scriptsMayStart = new Promise<void>(resolve => (startScripts = resolve))
  await page.route('**/_next/static/**/*.js', async route => {
    await scriptsMayStart
    await route.continue()
  })
  await page.goto('/?redirect=%2Flessons', { waitUntil: 'commit' })

  // A link replaced between press and release loses the tap
  const links = page.locator('a[href^="/auth/"]')
  await expect(page.getByRole('contentinfo')).toBeVisible()
  await links.evaluateAll(nodes => nodes.forEach(node => node.setAttribute('data-original', '')))
  startScripts()

  await expect(page.locator('a[href="/auth/login?redirect=%2Flessons"]').first()).toBeVisible()
  await waitForHydration(links.first())
  await expect(page.locator('a[href^="/auth/"]:not([data-original])')).toHaveCount(0)
})

test('a login remembered only by the browser leads to the login page, not round in circles', async ({ page }) => {
  // How every member's browser looks the first time they come back after this change
  await page.addInitScript(() => {
    if (sessionStorage.getItem('prepared')) return
    sessionStorage.setItem('prepared', 'yes')
    localStorage.setItem('pianow_user', JSON.stringify({ id: 'old', name: 'Old Member', email: 'old@test.dev' }))
    localStorage.setItem('pianow_token', 'a-token-from-before')
  })

  await page.goto('/auth/login')
  await waitForHydration(page.locator('#email'))
  await page.waitForTimeout(500)

  await expect(page).toHaveURL('/auth/login')
  expect(await page.evaluate(() => localStorage.getItem('pianow_user'))).toBeNull()
})

test('a member stays logged in when the browser forgets their details', async ({ page }) => {
  const email = `forgetful-${Date.now()}@test.dev`
  await signUp(page, email, 'correct-horse-battery')
  await page.evaluate(() => localStorage.clear())

  await page.goto('/account/profile')

  await expect(page.getByText(email).first()).toBeVisible()
})

test('a member whose login was ended by the server can log in again', async ({ page }) => {
  const email = `ended-${Date.now()}@test.dev`
  await signUp(page, email, 'correct-horse-battery')

  // The cookie still looks valid, but the server no longer accepts it
  await page.route('**/api/auth/me', route => route.fulfill({ status: 401, json: { error: 'Unauthorized' } }))
  await page.goto('/auth/login')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your first tune is fifteen notes long.')
  await page.unroute('**/api/auth/me')

  await page.getByRole('link', { name: 'Log in' }).first().click()
  await waitForHydration(page.locator('#email'))
  await page.fill('#email', email)
  await page.fill('#password', 'correct-horse-battery')
  await page.locator('button[type="submit"]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn to play, one lesson at a time.')
})
