import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { button, collectProblems, filledShare, goThroughEveryStop, nextButton, openLesson as openAt, turnOff3D, words } from './helpers'

const SLUG = 'how-does-a-magnet-pull'
const STOPS = 14
const openLesson = (page: Page, stop?: number) => openAt(page, SLUG, STOPS, stop)
/** The stop itself, without the written lesson below it. */
const stopOf = (page: Page) => page.locator('[aria-live=polite]')
const slide = (page: Page, name: string, to: number) => page.getByRole('slider', { name }).fill(String(to))
const rowOf = (page: Page, name: string) => page.getByText(name, { exact: true }).locator('..')
const linedUp = async (page: Page) => Number.parseInt((await rowOf(page, 'Lined up').textContent())!.replace('Lined up', ''))

test('fits the screen, and the nail jumps to the magnet', async ({ page }) => {
  const problems = collectProblems(page)
  await openLesson(page)
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 })
  // The label on the nail shows that the picture is ready.
  await expect(page.getByText('Iron nail', { exact: true })).toBeVisible({ timeout: 60_000 })
  await slide(page, 'Magnet', 26)
  await expect(rowOf(page, 'Gap')).toContainText('0.0 cm', { timeout: 30_000 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(problems).toEqual([])
})

for (const [what, stop] of [['compass', 4], ['atoms', 6], ['domains', 7], ['Earth', 13]] as const) {
  test(`draws the ${what}`, async ({ page }) => {
    await openLesson(page, stop)
    await expect.poll(() => filledShare(page), { timeout: 30_000 }).toBeGreaterThan(0.05)
  })
}

test.describe('the whole journey', () => {
  test.skip(({ viewport }) => viewport?.width !== 360, 'small phone only')

  test('goes through every stop and opens every "Why?"', async ({ page }) => {
    const problems = collectProblems(page)
    await openLesson(page)
    await goThroughEveryStop(page, STOPS)
    expect(problems).toEqual([])
  })

  test('asks first, and only iron jumps', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 2)
    await expect(stopOf(page)).not.toContainText('one jumps')
    await button(page, 'All three').click()
    await expect(page.getByText('Not this time. Look again.')).toBeVisible()
    await expect(stopOf(page)).toContainText('one jumps')
    await button(page, 'Copper').click()
    await slide(page, 'Magnet', 35)
    await expect(rowOf(page, 'Gap')).toContainText('1.0 cm')
    await expect(rowOf(page, 'Push')).toContainText('0.00000002')
    await nextButton(page).click()
    await button(page, 'North to north').click()
    await slide(page, 'Magnet', 40)
    await expect(rowOf(page, 'Gap')).toContainText(/[34]\.\d cm/)
  })

  test('magnetises the nail, and steel remembers', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 8)
    await slide(page, 'Magnet', 45)
    await expect.poll(() => linedUp(page), { timeout: 60_000 }).toBeGreaterThan(30)
    for (let stop = 8; stop < 11; stop++) await nextButton(page).click()
    await button(page, 'Steel').click()
    await button(page, 'Stroke it with the magnet').click()
    await expect(button(page, 'Stroking…')).toBeVisible()
    await expect(button(page, 'Stroke it with the magnet')).toBeVisible({ timeout: 30_000 })
    await expect.poll(() => linedUp(page), { timeout: 30_000 }).toBeGreaterThan(80)
    await nextButton(page).click()
    await slide(page, 'Heat', 1000)
    await expect.poll(() => linedUp(page), { timeout: 30_000 }).toBeLessThan(35)
    await nextButton(page).click()
    await button(page, 'Go to Lagos').click()
    await expect(rowOf(page, 'Strength')).toContainText('31 µT')
  })

  test('explores the table, the domains and the atoms', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await button(page, 'Explore').click()
    await expect(words(page)).toHaveText('On the table')
    await button(page, 'Compasses').click()
    await button(page, 'Lines').click()
    await expect(page.getByText('Each line goes the way the compasses point.')).toBeVisible()
    await button(page, 'Domains').click()
    await button(page, 'South faces it').click()
    await button(page, 'Atoms').click()
    await expect(words(page)).toHaveText('Atoms of iron')
    await button(page, 'Tour').click()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible()
  })
})
