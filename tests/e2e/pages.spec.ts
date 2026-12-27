import { expect, test } from '@playwright/test'

const pages = ['/', '/lessons', '/lessons/how-a-neural-network-works']

for (const path of pages) {
  test(`${path} opens cleanly`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', message => message.type() === 'error' && problems.push(message.text()))
    page.on('pageerror', error => problems.push(error.message))

    const response = await page.goto(path, { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}

test('the home page leads to the first lesson', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'Start the first lesson' }).click()
  await expect(page).toHaveURL('/lessons/how-a-neural-network-works')
  await expect(page.locator('h1')).toHaveText('How does a neural network work?')
})

test('planned lessons cannot be opened', async ({ page }) => {
  await page.goto('/lessons', { waitUntil: 'networkidle' })
  await expect(page.getByRole('link', { name: 'How does attention work?' })).toHaveCount(0)
})

test('main buttons are big enough to tap', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  for (const name of ['All lessons', 'Start the first lesson']) {
    const box = await page.getByRole('link', { name }).boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('a missing page explains itself', async ({ page }) => {
  const response = await page.goto('/nope', { waitUntil: 'networkidle' })
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toHaveText('This page doesn’t exist')
})
