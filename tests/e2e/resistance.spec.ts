import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { button, collectProblems, filledShare, goThroughEveryStop, nextButton, openLesson as openAt, turnOff3D, words } from './helpers'

const SLUG = 'how-does-resistance-slow-a-current'
const STOPS = 13
const openLesson = (page: Page, stop?: number) => openAt(page, SLUG, STOPS, stop)
const slider = (page: Page, name: string) => page.getByRole('slider', { name })
/** The stop itself, without the written lesson below it. */
const stopOf = (page: Page) => page.locator('[aria-live=polite]')

test('fits the screen, and swapping the wire dims the bulb', async ({ page }) => {
  const problems = collectProblems(page)
  await openLesson(page)
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 })
  // The label on the wire shows that the picture is ready.
  await expect(page.getByText('Battery: 3 V', { exact: true })).toBeVisible({ timeout: 60_000 })
  await button(page, 'Nichrome').click()
  await expect(page.getByText('0.18 A')).toBeVisible()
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
    await expect(stopOf(page)).toContainText('Which one gets hot?')
    await expect(stopOf(page)).not.toContainText('1,000 joules')
    await button(page, 'The cable').click()
    await expect(page.getByText('Not this time. Look again.')).toBeVisible()
    await expect(stopOf(page)).toContainText('1,000 joules')
    await button(page, 'Inside the cable').click()
    await expect(page.getByText('It stays cool.')).toBeVisible()
  })

  test('the numbers follow what the visitor does, even without 3D', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 5)
    await slider(page, 'Push').fill('3')
    await expect(page.getByText('0.30 A')).toBeVisible()
    await nextButton(page).click()
    await slider(page, 'Length').fill('2')
    await expect(page.getByText('0.075 A')).toBeVisible()
    await expect(page.getByText('20.0 Ω')).toBeVisible()
  })

  test('lets the visitor build 20 ohms in two ways', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 10)
    const answer = page.getByRole('status').filter({ hasText: 'Your wire' })
    await expect(answer).toContainText('You need more.')
    await slider(page, 'Length').fill('2')
    await expect(answer).toContainText('That’s it!')
    await button(page, 'Half area').click()
    await expect(answer).toContainText('That’s too much.')
    await slider(page, 'Length').fill('1')
    await expect(answer).toContainText('That’s it!')
  })

  test('explores with any wire', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await button(page, 'Explore').click()
    await expect(words(page)).toHaveText('Nichrome: 10.0 Ω')
    await button(page, 'Copper').click()
    await expect(words(page)).toHaveText('Copper: 0.15 Ω')
    await slider(page, 'Heat').fill('600')
    await expect(words(page)).toHaveText('Copper: 0.50 Ω')
    await button(page, 'Atoms').click()
    await expect(page.getByText('You’re next to one electron.')).toBeVisible()
    await button(page, 'Tour').click()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible()
  })
})
