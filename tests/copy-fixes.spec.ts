// What WordPress used to do on its server and the copy now does by itself.
import { test, expect } from '@playwright/test'

test('search finds a page by its words', async ({ page }) => {
  await page.goto('/search/?s=braiding')
  await expect(page.locator('#ffc-search-results a[href$="braiding/"]').first()).toBeVisible()
})

test('search says so when nothing matches', async ({ page }) => {
  await page.goto('/search/?s=zzqqxx')
  await expect(page.locator('body')).toContainText(/No Results Found|Nothing Found/)
})

test('an old short address opens its page', async ({ page }) => {
  await page.goto('/?p=1193')
  await expect(page).toHaveURL(/braiding\/$/)
})

test('a made-up address shows the not-found page in the site design', async ({ page }) => {
  const res = await page.goto('/zz-check/deeper/')
  expect(res?.status()).toBe(404)
  await expect(page.locator('#ffc-standard-footer')).toHaveCount(1)
  await expect(page.locator('body')).toContainText(/found/)
})
