import { expect, Locator, Page, test } from '@playwright/test'

// Typing or clicking before React attaches to the page would be lost
async function waitForHydration(element: Locator) {
  await expect
    .poll(() => element.evaluate(node => Object.keys(node).some(key => key.startsWith('__reactProps'))))
    .toBe(true)
}

async function signUp(page: Page, email: string, password: string) {
  await page.goto('/auth/signup')
  await waitForHydration(page.locator('#name'))
  await page.fill('#name', 'Smoke Tester')
  await page.fill('#signup-email', email)
  await page.fill('#password', password)
  await page.fill('#confirm-password', password)
  await page.check('#terms')
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page).toHaveURL('/')
}

test('the home page keyboard plays real notes and the page makes no invented claims', async ({ page }) => {
  // Counts the tones the page asks the browser to play
  await page.addInitScript(() => {
    const counted = window as unknown as { notesPlayed: number }
    counted.notesPlayed = 0
    const Original = window.AudioContext
    window.AudioContext = class extends Original {
      createOscillator() {
        counted.notesPlayed++
        return super.createOscillator()
      }
    }
  })

  await page.goto('/')
  await expect(page.getByText('10,000+')).toHaveCount(0)
  await expect(page.getByText('Interactive Rhythm')).toHaveCount(0)

  const sol = page.getByRole('button', { name: 'Play Sol (G4)' })
  await waitForHydration(sol)
  await sol.click()

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { notesPlayed: number }).notesPlayed))
    .toBeGreaterThan(0)
  await expect(page.getByText('That was Sol (G4).')).toBeVisible()

  await page.getByRole('link', { name: 'Browse lessons' }).first().click()
  await expect(page).toHaveURL('/lessons')
})

test('no invented teachers are shown before anyone has joined', async ({ page }) => {
  const inventedTeachers = /Sarah Johnson|Mike Rodriguez|Alex Thompson/

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Teach on PIANOW' })).toBeVisible()
  await expect(page.getByText(inventedTeachers)).toHaveCount(0)

  await page.goto('/lessons/book')
  await expect(page.getByText("Booking isn't open yet")).toBeVisible()
  await expect(page.getByText(inventedTeachers)).toHaveCount(0)

  // The old search page now leads to the list
  await page.goto('/teachers/find')
  await expect(page).toHaveURL('/teachers')
  await expect(page.getByText('No teachers have joined yet')).toBeVisible()
  await expect(page.getByText(inventedTeachers)).toHaveCount(0)

  expect((await page.goto('/teachers/1'))?.status()).toBe(404)
})

test('every lesson opens the lesson it names, without invented teachers or students', async ({ page }) => {
  test.slow() // Opens many pages
  await page.goto('/lessons')
  await expect(page.getByText(/students|with Jazz Master/)).toHaveCount(0)
  const links = await page
    .locator('main a[href^="/lessons/"]')
    .evaluateAll(all => all.map(link => ({ href: link.getAttribute('href')!, title: link.textContent!.trim() })))
  expect(links).toHaveLength(11)

  for (const { href, title } of links) {
    await page.goto(href)
    await expect(page.locator('h1')).toHaveText(title)
  }

  await expect(page.getByText(/Sarah Johnson|students/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Download' })).toHaveCount(0)
  expect((await page.goto('/lessons/999'))?.status()).toBe(404)
})

test('the live page does not list sessions that are not happening', async ({ page }) => {
  await page.goto('/live')

  await expect(page.getByText('Nothing is scheduled yet')).toBeVisible()
  await expect(page.getByText(/watching/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Go Live' })).toHaveCount(0)
})

test('careers keeps its guides and checklist, but lists no jobs and asks for no details', async ({ page }) => {
  await page.goto('/careers')
  await expect(page.getByText(/Serena Grand|Grace Community|SoundWave|Skyline Indie|Starlight|Apex Entertainment/)).toHaveCount(0)
  await expect(page.locator('main').getByRole('textbox')).toHaveCount(0)

  await page.getByText('Building a Private Teaching Studio').click()
  await expect(page.getByText('Step 1: Shift to Monthly Tuition')).toBeVisible()

  const video = page.getByRole('checkbox', { name: '60-Second Audition Video' })
  await waitForHydration(video)
  await video.check()
  await page.reload()
  await expect(video).toBeChecked()
})

test('a new member starts with an empty cart and practice log, and the tracker shows only what they log', async ({ page }) => {
  await signUp(page, `blank-slate-${Date.now()}@test.dev`, 'correct-horse-battery')
  await page.goto('/cart')
  await expect(page.getByText('Your cart is empty')).toBeVisible()

  await page.goto('/lessons/tracker')
  const analytics = page.getByRole('tab', { name: 'Analytics' })
  await waitForHydration(analytics)
  await expect(page.getByText('0 days')).toBeVisible()
  await expect(page.getByText(/Chopin|Sarah Johnson/)).toHaveCount(0)
  await analytics.click()
  await expect(page.getByText('Log a practice session to see your week here.')).toBeVisible()

  await page.getByRole('button', { name: 'Log Practice', exact: true }).click()
  await page.fill('#practice-piece', 'C major scale')
  await page.getByRole('button', { name: 'Save Session' }).click()
  await expect(page.getByText('Practice Logged Successfully!').first()).toBeVisible()
  await expect(page.getByText('1 day', { exact: true })).toBeVisible()
  await expect(page.getByText('Log a practice session to see your week here.')).toHaveCount(0)
})

test('an admin can approve an application, and sees why one cannot be approved', async ({ page }) => {
  // The test server has no admin, so its answers are stood in here; tests/api covers the real ones
  const application = (id: string, firstName: string, extra = {}) => ({
    id, firstName, lastName: 'Obi', email: `${firstName.toLowerCase()}@test.dev`, phone: '+234 800 000 0000',
    location: 'Lagos', instruments: ['Piano'], experience: '', bio: 'Gospel pianist.', status: 'pending',
    createdAt: '2026-01-05T00:00:00Z', updatedAt: '2026-01-05T00:00:00Z', ...extra,
  })
  const admin = { id: 'admin-1', name: 'Admin', email: 'admin@test.dev', role: 'admin' }
  await page.addInitScript(user => {
    localStorage.setItem('pianow_user', JSON.stringify(user))
    localStorage.setItem('pianow_token', 'stand-in')
  }, admin)
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: admin } }))
  await page.route('**/api/teachers/apply', route =>
    route.fulfill({ json: { applications: [
      application('app-ada', 'Ada', { sampleVideoUrl: 'javascript:alert(1)' }),
      application('app-ben', 'Ben', { sampleVideoUrl: 'https://example.com/ben' }),
    ] } })
  )
  await page.route('**/api/teachers/apply/app-ada', route => route.fulfill({ json: { application: {} } }))
  await page.route('**/api/teachers/apply/app-ben', route =>
    route.fulfill({ status: 409, json: { error: 'There is no PIANOW account for ben@test.dev.' } })
  )

  await page.goto('/admin/applications')
  await expect(page.getByRole('link', { name: 'https://example.com/ben' })).toBeVisible()
  await expect(page.getByText('javascript:alert(1)')).toBeVisible()
  await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0)

  for (const name of ['Ada Obi', 'Ben Obi']) {
    await page.getByRole('button', { name: `Approve ${name}` }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Approve' }).click()
  }

  await expect(page.getByText('Ada Obi, ada@test.dev')).toBeVisible()
  await expect(page.getByText('Approved', { exact: true })).toBeVisible()
  await expect(page.getByText('There is no PIANOW account for ben@test.dev.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Approve Ben Obi' })).toBeVisible()
})

test('members cannot see teacher applications', async ({ page }) => {
  await signUp(page, `not-admin-${Date.now()}@test.dev`, 'correct-horse-battery')

  await page.goto('/admin/applications')

  await expect(page.getByText('Only PIANOW admins can see this page.')).toBeVisible()
})

async function openProfileEditor(page: Page) {
  await page.goto('/account/profile')
  const edit = page.getByRole('button', { name: 'Edit Info' })
  await waitForHydration(edit)
  await expect(edit).toBeEnabled()
  await edit.click()
}

test('the login page explains when there have been too many failed attempts', async ({ page }) => {
  const email = `blocked-${Date.now()}@test.dev`
  for (let i = 0; i < 5; i++) {
    await page.request.post('/api/auth/login', { data: { email, password: 'not-the-password' } })
  }

  await page.goto('/auth/login')
  await waitForHydration(page.locator('#email'))
  await page.fill('#email', email)
  await page.fill('#password', 'not-the-password')
  await page.locator('button[type="submit"]').click()

  await expect(page.getByText('Too many failed login attempts').first()).toBeVisible()
})

test('someone who forgot their password is told what to do', async ({ page }) => {
  await page.goto('/auth/login')
  const forgot = page.getByRole('button', { name: 'Forgot password?' })
  await waitForHydration(forgot)
  await forgot.click()

  await expect(page.getByRole('status').getByRole('link', { name: '0769397959' })).toBeVisible()
})

test('signing in does not send anyone to another website', async ({ page }) => {
  await signUp(page, `redirect-${Date.now()}@test.dev`, 'correct-horse-battery')

  await page.goto('/auth/login?redirect=//example.com')

  await expect(page).toHaveURL('/')
})

test('a new member sees no invented lessons or notification switches', async ({ page }) => {
  await signUp(page, `new-member-${Date.now()}@test.dev`, 'correct-horse-battery')
  await page.goto('/account/profile')

  const lessonsTab = page.getByRole('tab', { name: 'Lessons' })
  await waitForHydration(lessonsTab)
  await lessonsTab.click()
  await expect(page.getByText('You have no lessons yet.')).toBeVisible()
  await expect(page.getByText('Instructor David')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Browse All Lessons' })).toBeVisible()

  await page.getByRole('tab', { name: 'Settings' }).click()
  await expect(page.getByRole('tabpanel', { name: 'Settings' }).getByText('Account Security')).toBeVisible()
  await expect(page.getByRole('switch')).toHaveCount(0)
})

test('the profile shows the month the member really joined', async ({ page }) => {
  await signUp(page, `joined-${Date.now()}@test.dev`, 'correct-horse-battery')
  const thisMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

  await page.goto('/account/profile')

  await expect(page.getByText(`Member since ${thisMonth}`)).toBeVisible()
})

test('profile details follow the account to another browser', async ({ page, browser }) => {
  const email = `profile-${Date.now()}@test.dev`
  const password = 'correct-horse-battery'
  await signUp(page, email, password)

  await openProfileEditor(page)
  await expect(page.locator('#email')).toBeDisabled()
  await page.fill('#name', 'Renamed Pianist')
  await page.fill('#phone', '+234 800 000 0000')
  await page.fill('#bio', 'Learning jazz piano.')
  await page.getByRole('button', { name: 'Save Changes' }).click()
  await expect(page.getByText('Profile Updated').first()).toBeVisible()

  const otherBrowser = await browser.newContext()
  const otherPage = await otherBrowser.newPage()
  await otherPage.goto('/auth/login')
  await waitForHydration(otherPage.locator('#email'))
  await otherPage.fill('#email', email)
  await otherPage.fill('#password', password)
  await otherPage.locator('button[type="submit"]').click()
  await expect(otherPage).toHaveURL('/')

  await otherPage.goto('/account/profile')
  await expect(otherPage.getByText('Renamed Pianist').first()).toBeVisible()
  await expect(otherPage.getByText('+234 800 000 0000')).toBeVisible()
  await expect(otherPage.getByText('Learning jazz piano.')).toBeVisible()
  await otherBrowser.close()
})

test('details an older version saved only in this browser are kept and uploaded', async ({ page }) => {
  await signUp(page, `old-profile-${Date.now()}@test.dev`, 'correct-horse-battery')
  const storageKey = await page.evaluate(() => {
    const key = `pianow_profile_${JSON.parse(localStorage.getItem('pianow_user')!).id}`
    localStorage.setItem(key, JSON.stringify({ phone: '+234 700 000 0000' }))
    return key
  })

  await openProfileEditor(page)
  await expect(page.locator('#phone')).toHaveValue('+234 700 000 0000')
  await page.getByRole('button', { name: 'Save Changes' }).click()
  await expect(page.getByText('Profile Updated').first()).toBeVisible()

  const token = await page.evaluate(() => localStorage.getItem('pianow_token'))
  const response = await page.request.get('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
  expect((await response.json()).profile.phone).toBe('+234 700 000 0000')
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).not.toContain('+234 700 000 0000')
})

test('a background login refresh does not wipe a profile being edited', async ({ page }) => {
  await signUp(page, `refresh-${Date.now()}@test.dev`, 'correct-horse-battery')

  await openProfileEditor(page)
  await page.fill('#bio', 'Still typing')
  await page.evaluate(() => window.dispatchEvent(new Event('pianow_auth_change')))
  await page.waitForTimeout(500)

  await expect(page.locator('#bio')).toHaveValue('Still typing')
})

test('a failed profile save says so and keeps what was typed', async ({ page }) => {
  await signUp(page, `save-failure-${Date.now()}@test.dev`, 'correct-horse-battery')
  await page.route('**/api/auth/profile', route =>
    route.request().method() === 'PUT'
      ? route.fulfill({ status: 500, json: { error: 'Your profile could not be saved. Please try again.' } })
      : route.continue()
  )

  await openProfileEditor(page)
  await page.fill('#bio', 'Typed before the failure')
  await page.getByRole('button', { name: 'Save Changes' }).click()

  await expect(page.getByText('Your profile could not be saved').first()).toBeVisible()
  await expect(page.getByText('Profile Updated')).toHaveCount(0)
  await expect(page.locator('#bio')).toHaveValue('Typed before the failure')
})

test('a profile that fails to load cannot be saved over', async ({ page }) => {
  await signUp(page, `load-failure-${Date.now()}@test.dev`, 'correct-horse-battery')
  await page.route('**/api/auth/profile', route =>
    route.fulfill({ status: 500, json: { error: 'Your profile could not be loaded. Please try again.' } })
  )

  await page.goto('/account/profile')

  await expect(page.getByText('We could not load your details')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Edit Info' })).toBeDisabled()
})

test('a user can change their password', async ({ page }) => {
  const email = `password-${Date.now()}@test.dev`
  const oldPassword = 'correct-horse-battery'
  const newPassword = 'a-brand-new-passphrase'
  await signUp(page, email, oldPassword)

  await page.goto('/account/profile')
  const securityTab = page.getByRole('tab', { name: 'Security' })
  await waitForHydration(securityTab)
  await securityTab.click()
  const changePassword = page.getByRole('button', { name: 'Change Password', exact: true })
  await expect(changePassword).toBeVisible()
  await expect(page.getByText('Two-Factor Authentication')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Sign out other devices' })).toHaveCount(0)
  await changePassword.click()

  await page.fill('#current-pass', 'wrong-password')
  await page.fill('#new-pass', newPassword)
  await page.fill('#confirm-pass', newPassword)
  await page.getByRole('button', { name: 'Update Password' }).click()
  await expect(page.getByText('Your current password is incorrect')).toBeVisible()

  await page.fill('#current-pass', oldPassword)
  await page.getByRole('button', { name: 'Update Password' }).click()
  await expect(page.getByText('Password Changed').first()).toBeVisible()

  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(newPassword)

  const logIn = (password: string) => page.request.post('/api/auth/login', { data: { email, password } })
  expect((await logIn(newPassword)).status()).toBe(200)
  expect((await logIn(oldPassword)).status()).toBe(401)
})

test('plain-text passwords left by the old version are cleared', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('pianow_user_password_old@test.dev', 'old-plain-text'))

  await page.reload()

  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pianow_user_password_old@test.dev')))
    .toBeNull()
})

test('a new visitor can sign up, add a product and reach checkout', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))

  await signUp(page, `smoke-${Date.now()}@test.dev`, 'correct-horse-battery')

  await page.goto('/shop/product/yamaha-p-125-digital-piano')
  const addToCart = page.getByRole('button', { name: 'Add to Cart' })
  await waitForHydration(addToCart)
  await addToCart.click()

  await page.goto('/cart')
  await expect(page.getByRole('heading', { name: 'Yamaha P-125 Digital Piano' })).toBeVisible()

  await page.getByRole('button', { name: 'Proceed to Checkout' }).click()
  await expect(page).toHaveURL('/checkout')
  await expect(page.getByRole('heading', { name: 'Checkout', exact: true })).toBeVisible()
  await expect(page.getByText('Yamaha P-125 Digital Piano')).toBeVisible()
  await expect(page.getByText('Online payments are coming soon')).toBeVisible()
  await expect(page.locator('main input')).toHaveCount(0)

  await page.goto('/account/profile')
  await expect(page.getByRole('tab', { name: 'Security' })).toBeVisible()
  await expect(page.getByText('Payment Methods')).toHaveCount(0)

  expect(pageErrors).toEqual([])
})

test('the lesson payment page asks for no payment details', async ({ page }) => {
  await page.goto('/lessons/payment')

  await expect(page.getByText('Online payments are coming soon')).toBeVisible()
  await expect(page.locator('main input')).toHaveCount(0)
})

for (const path of ['/checkout/success', '/lessons/payment/success']) {
  test(`${path} no longer announces a payment`, async ({ page }) => {
    const response = await page.goto(path)

    expect(response?.status()).toBe(404)
  })
}

test('checkout sends signed-out visitors to the login page', async ({ page }) => {
  await page.goto('/checkout')

  await expect(page).toHaveURL(/\/auth\/login\?redirect=/)
})

test('the shop shows no ratings or reviews, because nobody can leave one', async ({ page }) => {
  for (const path of ['/shop', '/shop/pianos', '/shop/product/yamaha-cp88-stage-piano']) {
    await page.goto(path)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('main .lucide-star')).toHaveCount(0)
    await expect(page.locator('main').getByText(/⭐|reviews/i)).toHaveCount(0)
  }
})

const shopSections = ['/shop', '/shop/pianos', '/shop/guitars', '/shop/drums', '/shop/audio', '/shop/accessories', '/shop/instruments']

test('products open their own page from every part of the shop and the home page', async ({ page }) => {
  test.slow() // Opens many pages
  for (const path of ['/', ...shopSections]) {
    await page.goto(path)
    const titles = page.locator('main a[href^="/shop/product/"]').filter({ has: page.locator('h3') })
    await expect(titles.first()).toBeVisible()
    const products = await titles.evaluateAll(links =>
      links.map(link => ({ href: link.getAttribute('href')!, name: link.querySelector('h3')!.textContent!.trim() }))
    )

    for (const { href, name } of [products[0], products[products.length - 1]]) {
      await page.goto(href)
      await expect(page.locator('h1')).toHaveText(name)
    }
  }
})

test('products from different shop sections stay separate in the cart', async ({ page }) => {
  const names: string[] = []
  for (const path of ['/shop/drums', '/shop/guitars']) {
    await page.goto(path)
    const add = page.getByRole('button', { name: 'Add to Cart' }).first()
    await waitForHydration(add)
    names.push((await page.locator('main a[href^="/shop/product/"] h3').first().textContent())!.trim())
    await add.click()
  }

  await page.goto('/cart')
  for (const name of names) await expect(page.getByRole('heading', { name })).toBeVisible()
})
