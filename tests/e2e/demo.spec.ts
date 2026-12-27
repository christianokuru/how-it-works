import { expect, test } from '@playwright/test'
import { button, collectProblems, draw } from './helpers'

test('reads a drawing, then leads into the lesson', async ({ page }) => {
  const problems = collectProblems(page)

  await page.goto('/subjects/computer/artificial-intelligence', { waitUntil: 'networkidle' })
  await expect(button(page, 'Read it')).toBeDisabled()
  await button(page, 'Read it').scrollIntoViewIfNeeded()

  await draw(page.locator('canvas'), [[0.3, 0.2], [0.65, 0.2], [0.5, 0.45], [0.7, 0.6], [0.6, 0.82], [0.3, 0.82]])
  await button(page, 'Read it').click()
  await expect(page.getByText('% sure')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('status')).toContainText('3')
  const invitation = page.getByRole('link', { name: 'Go inside' })
  await expect(invitation).toBeInViewport({ ratio: 1 })
  // The demo never needs 3D, so it must not download it.
  const has3D = await page.evaluate(async () => {
    const scripts = performance.getEntriesByType('resource').map(({ name }) => name).filter(name => name.endsWith('.js'))
    const texts = await Promise.all(scripts.map(async script => (await fetch(script)).text()))
    return texts.some(text => text.includes('WebGLRenderer'))
  })
  expect(has3D).toBe(false)

  await invitation.click()
  await expect(page.getByText('1 of 23')).toBeVisible({ timeout: 30_000 })
  expect(problems).toEqual([])
})

test('lets you clear and draw again', async ({ page }) => {
  await page.goto('/subjects/computer/artificial-intelligence', { waitUntil: 'networkidle' })
  await draw(page.locator('canvas'), [[0.5, 0.2], [0.5, 0.8]])
  await button(page, 'Clear').click()
  await expect(page.getByText('Draw a digit here, 0 to 9')).toBeVisible()
  await expect(button(page, 'Read it')).toBeDisabled()
})
