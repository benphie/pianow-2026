import { expect, test } from '@playwright/test'
import { signUpAsAnyone } from './helpers'

// Many phones in use are 320 to 360 pixels wide
test.use({ viewport: { width: 320, height: 640 } })

test('a logged-in member on a small phone sees the whole header without scrolling sideways', async ({ page }) => {
  await signUpAsAnyone(page)

  for (const path of ['/', '/live', '/teachers']) {
    await page.goto(path)
    const menuButton = page.locator('#header-mobile-menu-btn')
    await expect(menuButton).toBeVisible()
    await expect(page.locator('#header-profile-button')).toBeVisible()

    const fit = await page.evaluate(() => ({
      pageWidth: document.documentElement.scrollWidth,
      screenWidth: document.documentElement.clientWidth,
      menuRight: document.querySelector('#header-mobile-menu-btn')!.getBoundingClientRect().right,
    }))
    expect(fit.pageWidth, path).toBeLessThanOrEqual(fit.screenWidth)
    expect(fit.menuRight, path).toBeLessThanOrEqual(fit.screenWidth)
  }
})

test('footer links are big enough to tap on a phone', async ({ page }) => {
  await signUpAsAnyone(page)
  await page.goto('/live')

  const heights = await page.locator('footer a').evaluateAll(links =>
    links.map(link => ({ text: (link as HTMLElement).innerText.trim(), height: link.getBoundingClientRect().height }))
  )
  expect(heights.length).toBeGreaterThan(10)
  expect(heights.filter(link => link.height < 32)).toEqual([])
})
