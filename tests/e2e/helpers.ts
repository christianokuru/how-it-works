import type { Locator, Page } from '@playwright/test'

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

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
