import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { button, collectProblems, filledShare, goThroughEveryStop, nextButton, openLesson as openAt, turnOff3D, words } from './helpers'

const SLUG = 'how-does-a-battery-push-electricity'
const STOPS = 15
const openLesson = (page: Page, stop?: number) => openAt(page, SLUG, STOPS, stop)
/** The stop itself, without the written lesson below it. */
const stopOf = (page: Page) => page.locator('[aria-live=polite]')
/** The number at the end of a row. */
const countIn = async (page: Page, name: string) => Number((await page.getByText(name, { exact: true }).locator('xpath=following-sibling::*').textContent())!.replace('−', '-'))

test('fits the screen, and closing the switch lights the bulb', async ({ page }) => {
  const problems = collectProblems(page)
  await openLesson(page)
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 })
  // The label on the cells shows that the picture is ready.
  await expect(page.getByText('Battery: 3 cells', { exact: true })).toBeVisible({ timeout: 60_000 })
  await button(page, 'Close the switch').click()
  await expect(page.getByText('0.27 A')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(problems).toEqual([])
})

test('draws the plates and the ions', async ({ page }) => {
  await openLesson(page, 7)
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

  test('crowds the zinc with electrons, once it is in the liquid', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 3)
    await button(page, 'Put the zinc in').click()
    await expect.poll(() => countIn(page, 'Extra electrons on the plate'), { timeout: 60_000 }).toBeGreaterThan(25)
    await nextButton(page).click()
    await expect(stopOf(page)).not.toContainText('as many ions come back')
    await button(page, 'It goes on').click()
    await expect(page.getByText('Not this time. Look again.')).toBeVisible()
    await expect(stopOf(page)).toContainText('as many ions come back')
  })

  test('sends electrons through the wire, and back on a charger', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 7)
    await button(page, 'Join them').click()
    await expect.poll(() => countIn(page, 'Electrons through the wire'), { timeout: 60_000 }).toBeGreaterThan(8)
    for (let stop = 7; stop < 13; stop++) await nextButton(page).click()
    await button(page, 'Connect the charger').click()
    await expect(page.getByText('Electrons go to the').locator('..')).toContainText('zinc')
    await expect.poll(async () => page.getByText('Zinc plate', { exact: true }).locator('..').textContent(), { timeout: 60_000 }).toMatch(/\+[3-9] atoms/)
  })

  test('the numbers follow the metals, the wire and the hours', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page, 9)
    await button(page, 'Silver').last().click()
    await expect(page.getByRole('status')).toHaveText('1.56 V')
    await button(page, 'Zinc').last().click()
    await expect(page.getByRole('status')).toHaveText('0.00 V')
    await nextButton(page).click()
    await nextButton(page).click()
    await button(page, 'A bare wire').click()
    await expect(page.getByText('−3.30 V')).toBeVisible()
    await nextButton(page).click()
    await page.getByRole('slider', { name: 'Time' }).fill('100')
    await expect(page.getByText('0.00 A')).toBeVisible()
    await expect(page.getByText('38.7 g')).toBeVisible()
  })

  test('explores the cells', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await button(page, 'Explore').click()
    await expect(words(page)).toHaveText('The cells are working')
    await button(page, '1 cell').click()
    await expect(page.getByText('0.16 A')).toBeVisible()
    await button(page, 'Ions').click()
    await expect(page.getByText('Electrons through the wire')).toBeVisible()
    await button(page, 'Open the switch').click()
    await expect(words(page)).toHaveText('The switch is open')
    await button(page, 'Tour').click()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible()
  })
})
