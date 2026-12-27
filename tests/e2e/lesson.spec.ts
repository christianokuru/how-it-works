import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const LESSON = '/lessons/how-a-neural-network-works'
const STOPS = 23

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const words = (page: Page) => page.getByRole('heading', { level: 2 }).first()
const nextButton = (page: Page) => page.getByRole('navigation', { name: 'Lesson' }).getByRole('button').last()

function collectProblems(page: Page) {
  const problems: string[] = []
  page.on('console', message => message.type() === 'error' && problems.push(message.text()))
  page.on('pageerror', error => problems.push(error.message))
  return problems
}

/** Opens the lesson and waits until the network has trained. */
async function openLesson(page: Page) {
  await page.goto(LESSON)
  await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible({ timeout: 90_000 })
}

/** Makes the browser act like one that can't draw 3D. The lesson works without it, and tests run much faster. */
async function turnOff3D(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : original.call(this, kind as '2d', ...rest as [])
    } as typeof original
  })
}

async function draw(page: Page, spots: [number, number][]) {
  const pad = (await page.locator('dialog canvas').boundingBox())!
  const [first, ...others] = spots.map(([x, y]) => [pad.x + pad.width * x, pad.y + pad.height * y] as const)
  await page.mouse.move(...first!)
  await page.mouse.down()
  for (const spot of others) await page.mouse.move(...spot, { steps: 6 })
  await page.mouse.up()
}

test('fits the screen', async ({ page }) => {
  const problems = collectProblems(page)
  await openLesson(page)
  await nextButton(page).click()
  await expect(words(page)).toHaveText('The picture is made of pixels')
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(problems).toEqual([])
})

test.describe('the whole journey', () => {
  // The words and the network are the same at every size, so the long tests only run on the smallest phone.
  test.skip(({ viewport }) => viewport?.width !== 360, 'small phone only')

  test('goes through every stop and opens every "Why?"', async ({ page }) => {
    const problems = collectProblems(page)
    await openLesson(page)
    for (let stop = 1; stop <= STOPS; stop++) {
      await expect(page.getByText(`${stop} of ${STOPS}`, { exact: true })).toBeVisible()
      const title = await words(page).textContent()
      if (await button(page, 'Why?').count()) {
        await button(page, 'Why?').click()
        await expect(words(page)).not.toHaveText(title!)
        await button(page, 'Got it').click()
        await expect(words(page)).toHaveText(title!)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      if (stop < STOPS) await nextButton(page).click()
    }
    expect(problems).toEqual([])
  })

  test('the visitor can test weights and fix them', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    for (let stop = 1; stop < 16; stop++) await nextButton(page).click()
    await button(page, 'Raise').click()
    await expect(page.getByRole('status')).toContainText('Better.')
    await nextButton(page).click()
    const fix = button(page, 'Move every weight a little')
    while (await fix.isEnabled()) await fix.click()
    await expect(page.getByRole('status')).toContainText('of them a 3, so only')
  })

  test('explores, reads a drawing, learns it and forgets it', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await button(page, 'Explore').click()
    await expect(words(page)).toHaveText('It says 3')
    await button(page, 'Neuron').click()
    await button(page, 'Switch this neuron off').click()
    await expect(page.getByText('1 switched off.')).toBeVisible()

    await button(page, 'System').click()
    await button(page, 'Draw one').click()
    await draw(page, [[0.5, 0.15], [0.5, 0.85]])
    await button(page, 'Send it in').click()
    await button(page, 'No, teach it').click()
    await button(page, '8').click()
    await expect(words(page)).toHaveText(/but it’s an 8$/)
    await expect(async () => {
      await button(page, 'Teach it').click({ timeout: 2000 })
      await expect(words(page)).toHaveText('It says 8 now!', { timeout: 300 })
    }).toPass()
    await button(page, 'Forget').click()
    await expect(words(page)).toHaveText(/but it’s an 8$/)

    await button(page, 'Tour').click()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible()
  })

  test('can be left and opened again', async ({ page }) => {
    const problems = collectProblems(page)
    await openLesson(page)
    await page.getByRole('link', { name: 'All lessons' }).click()
    await expect(page).toHaveURL('/lessons')
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.goBack()
    await expect(page.getByText(`1 of ${STOPS}`)).toBeVisible({ timeout: 90_000 })
    await expect(page.getByRole('heading', { name: 'The whole lesson, written out' })).toBeAttached()
    expect(problems).toEqual([])
  })

  test('still teaches when the device cannot draw 3D', async ({ page }) => {
    await turnOff3D(page)
    await openLesson(page)
    await expect(page.getByText('Your browser can’t show the 3D picture')).toBeVisible()
    await nextButton(page).click()
    await expect(words(page)).toHaveText('The picture is made of pixels')
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the whole lesson can be read', async ({ page }) => {
    await page.goto(LESSON)
    await expect(page.getByRole('heading', { name: 'So how does it know it’s a 3?' })).toBeVisible()
    await expect(page.getByText('E. Alpaydin and C. Kaynak')).toBeVisible()
  })
})
