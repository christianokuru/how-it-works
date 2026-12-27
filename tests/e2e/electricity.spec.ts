import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { button, collectProblems, filledShare, goThroughEveryStop, nextButton, openLesson as openAt, turnOff3D, words } from './helpers'

const SLUG = 'how-does-electricity-flow'
const STOPS = 17

const openLesson = (page: Page, stop?: number) => openAt(page, SLUG, STOPS, stop)

test('fits the screen, and a tap on the switch lights the bulb', async ({ page }) => {
  const problems = collectProblems(page)
  await openLesson(page)
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 })
  // The label that follows the switch shows that the picture is ready.
  await expect(page.getByText('Switch', { exact: true })).toBeVisible({ timeout: 60_000 })
  const ring = page.locator('.after\\:animate-tap-ring')
  const place = (await ring.boundingBox())!
  await page.mouse.click(place.x + place.width / 2, place.y + place.height / 2)
  await expect(page.getByText('One full loop. The bulb is on.')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(problems).toEqual([])
})

test('draws the atoms inside the wire', async ({ page }) => {
  await openLesson(page, 2)
  // The numbers work without the picture, so only the picture can tell. Without atoms it fills 4%, with them at least 22%.
  await expect.poll(() => filledShare(page), { timeout: 30_000 }).toBeGreaterThan(0.12)
})

test.describe('the whole journey', () => {
  test.skip(({ viewport }) => viewport?.width !== 360, 'small phone only')

  test('goes through every stop and opens every "Why?"', async ({ page }) => {
    const problems = collectProblems(page)
    await openLesson(page)
    await goThroughEveryStop(page, STOPS)
    expect(problems).toEqual([])
  })

  test('asks first and answers after the guess', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 11)
    // The written lesson below holds the answer too, so look only at the stop itself.
    const stop = page.locator('[aria-live=polite]')
    await expect(stop).toContainText('What will the second say?')
    await expect(stop).not.toContainText('Both say')
    await button(page, 'Less').click()
    await expect(page.getByText('Not this time. Look again.')).toBeVisible()
    await expect(stop).toContainText('Both say 0.30 A.')
  })

  test('the numbers follow what the visitor does, even without 3D', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 13)
    await button(page, '1 cell').click()
    await expect(page.getByText('0.21 A').first()).toBeVisible()
    await expect(page.getByText('1,640 °C')).toBeVisible()
    await nextButton(page).click()
    await nextButton(page).click()
    await button(page, 'Turn one cell round').click()
    await expect(page.getByRole('status').filter({ hasText: '1.5 V − 1.5 V = 0 V' })).toBeVisible()
    await button(page, 'Turn both round').click()
    await expect(page.getByRole('status').filter({ hasText: 'Still on.' })).toBeVisible()
    await expect(page.getByText('0.30 A', { exact: true }).first()).toBeVisible()
  })

  test('explores with every part of the torch', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await button(page, 'Explore').click()
    await expect(words(page)).toHaveText('The bulb is on')
    await button(page, 'Turn a cell round').click()
    await expect(words(page)).toHaveText('The bulb is off')
    await button(page, 'Use AC').click()
    await expect(words(page)).toHaveText('The bulb is on')
    await button(page, 'Open the switch').click()
    await expect(words(page)).toHaveText('The bulb is off')
    await button(page, 'Tour').click()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible()
  })

  test('opens again without a connection, with its picture', async ({ page, context }) => {
    await openLesson(page)
    await expect(page.locator('canvas')).toHaveCount(1)
    await expect.poll(() => page.evaluate(async path => Boolean(await caches.match(path)), `/lessons/${SLUG}`), { timeout: 30_000 }).toBe(true)
    await page.waitForLoadState('networkidle')
    await context.setOffline(true)
    await page.reload()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible({ timeout: 60_000 })
    await expect(page.locator('canvas')).toHaveCount(1)
  })
})
