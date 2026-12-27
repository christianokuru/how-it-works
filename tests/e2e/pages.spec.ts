import { expect, test } from '@playwright/test'
import { collectProblems } from './helpers'

const pages = ['/', '/subjects', '/subjects/physics', '/subjects/physics/light-and-optics', '/subjects/computer/artificial-intelligence', '/lessons/how-a-neural-network-works', '/lessons/how-does-electricity-flow', '/lessons/how-does-resistance-slow-a-current', '/lessons/how-does-a-battery-push-electricity', '/lessons/how-does-a-magnet-pull']

for (const path of pages) {
  test(`${path} opens cleanly`, async ({ page }) => {
    const problems = collectProblems(page)
    const response = await page.goto(path, { waitUntil: 'networkidle' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}

test('leads from the home page to a lesson: subject, topic, subtopic', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'Choose a subject' }).click()
  await page.getByRole('link', { name: 'Computer' }).click()
  await page.getByRole('link', { name: 'Artificial intelligence' }).click()
  await page.getByRole('link', { name: 'How does a neural network work?' }).click()
  await expect(page).toHaveURL('/lessons/how-a-neural-network-works')
  await expect(page.locator('h1')).toHaveText('How does a neural network work?')
})

test('a topic with nothing ready says so, and offers a lesson that is open', async ({ page }) => {
  await page.goto('/subjects/physics/light-and-optics', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'How does light bend?' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'How does light bend?' })).toHaveCount(0)
  await page.getByRole('link', { name: 'How does electricity flow?' }).click()
  await expect(page).toHaveURL('/lessons/how-does-electricity-flow')
})

test('main buttons are big enough to tap', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  for (const name of ['Subjects', 'Choose a subject']) {
    const box = await page.getByRole('link', { name, exact: true }).boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('a missing page explains itself', async ({ page }) => {
  const response = await page.goto('/nope', { waitUntil: 'networkidle' })
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toHaveText('This page doesn’t exist')
})
