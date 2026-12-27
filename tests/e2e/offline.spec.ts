import { expect, test } from '@playwright/test'
import { button, collectProblems } from './helpers'

const LESSON = '/lessons/how-a-neural-network-works'

test.describe('without a connection', () => {
  test.skip(({ viewport }) => viewport?.width !== 360, 'the same at every size')

  test('a lesson opened once opens again, where you stopped', async ({ page, context }) => {
    await page.goto(LESSON)
    await expect(page.getByText('1 of 23')).toBeVisible({ timeout: 90_000 })
    await button(page, 'Go in').click()
    await expect(page.getByText('2 of 23')).toBeVisible()
    // Wait until the lesson has been kept on the device.
    await expect.poll(() => page.evaluate(async path => Boolean(await caches.match(path)), LESSON), { timeout: 30_000 }).toBe(true)
    await page.waitForLoadState('networkidle')

    await context.setOffline(true)
    await page.reload()
    await expect(page.getByText('2 of 23')).toBeVisible({ timeout: 90_000 })
    await expect(page.locator('canvas')).toHaveCount(2)
    await button(page, 'Start again').click()
    await expect(page.getByText('1 of 23')).toBeVisible()

    for (const [path, title] of [['/subjects', 'Subjects'], ['/subjects/computer', 'Computer'], ['/subjects/computer/artificial-intelligence', 'Artificial intelligence']] as const) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    }
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await page.goto('/never-opened')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re offline')
  })
})

test('the lesson list remembers how far you got', async ({ page }) => {
  const problems = collectProblems(page)
  await page.addInitScript(() => localStorage.setItem('progress', JSON.stringify({ 'how-a-neural-network-works': { step: 9, steps: 23, finished: false } })))
  await page.goto('/subjects/computer/artificial-intelligence')
  await expect(page.getByText('Continue, 9 of 23')).toBeVisible()
  expect(problems).toEqual([])
})
