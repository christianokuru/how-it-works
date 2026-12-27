import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
/** The title of the stop a lesson is at. */
export const words = (page: Page) => page.getByRole('heading', { level: 2 }).first()
export const nextButton = (page: Page) => page.getByRole('navigation', { name: 'Lesson' }).getByRole('button').last()

/** Remembers every error the page reports, so a test can check there were none. */
export function collectProblems(page: Page) {
  const problems: string[] = []
  page.on('console', message => message.type() === 'error' && problems.push(message.text()))
  page.on('pageerror', error => problems.push(error.message))
  return problems
}

/** Draws one line through these spots, given as shares of the pad's width and height. */
export async function draw(canvas: Locator, spots: [number, number][]) {
  const pad = (await canvas.boundingBox())!
  const { mouse } = canvas.page()
  const [first, ...others] = spots.map(([x, y]) => [pad.x + pad.width * x, pad.y + pad.height * y] as const)
  await mouse.move(...first!)
  await mouse.down()
  for (const spot of others) await mouse.move(...spot, { steps: 6 })
  await mouse.up()
}

/** Makes the browser act like one that can't draw 3D. The lesson works without it, and tests run much faster. */
export async function turnOff3D(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : original.call(this, kind as '2d', ...rest as [])
    } as typeof original
  })
}

/** Visits every stop, and opens and closes its "Why?". */
export async function goThroughEveryStop(page: Page, stops: number) {
  for (let stop = 1; stop <= stops; stop++) {
    await expect(page.getByText(`${stop} of ${stops}`, { exact: true })).toBeVisible()
    const title = await words(page).textContent()
    if (await button(page, 'Why?').count()) {
      await button(page, 'Why?').click()
      await expect(words(page)).not.toHaveText(title!)
      await button(page, 'Got it').click()
      await expect(words(page)).toHaveText(title!)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    if (stop < stops) await nextButton(page).click()
  }
}

/** Opens a lesson at one of its stops, as if the visitor had been there before. */
export async function openLesson(page: Page, slug: string, steps: number, stop = 1) {
  if (stop > 1) {
    await page.addInitScript(progress => localStorage.setItem('progress', JSON.stringify(progress)), { [slug]: { step: stop, steps, finished: false } })
  }
  await page.goto(`/lessons/${slug}`)
  await expect(page.getByText(`${stop} of ${steps}`, { exact: true })).toBeVisible({ timeout: 60_000 })
}

/** The share of the 3D picture that isn't as dark as the background. An empty picture gives nearly 0. */
export async function filledShare(page: Page) {
  const picture = (await page.locator('[role=img] canvas').first().screenshot()).toString('base64')
  // The lesson's security rules don't allow this, so an empty page does the counting.
  const counter = await page.context().newPage()
  const share = await counter.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = new OffscreenCanvas(image.width, image.height)
    const pen = canvas.getContext('2d')!
    pen.drawImage(image, 0, 0)
    const { data: pixels } = pen.getImageData(0, 0, image.width, image.height)
    let filled = 0
    for (let i = 0; i < pixels.length; i += 4) if (Math.max(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!) > 55) filled++
    return filled / (pixels.length / 4)
  }, picture)
  await counter.close()
  return share
}
