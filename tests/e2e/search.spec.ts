import { expect, test } from '@playwright/test'

test.skip(({ viewport }) => viewport?.width !== 360, 'the same at every size')

test('every page tells search engines and chat apps what it is', async ({ page, request }) => {
  for (const path of ['/', '/subjects', '/subjects/physics', '/subjects/computer/artificial-intelligence', '/lessons/how-a-neural-network-works', '/lessons/how-does-electricity-flow', '/lessons/how-does-resistance-slow-a-current', '/lessons/how-does-a-battery-push-electricity', '/lessons/how-does-a-magnet-pull']) {
    await page.goto(path)
    const read = (selector: string, attribute: string) => page.locator(selector).getAttribute(attribute)
    expect((await page.title()).length).toBeGreaterThan(10)
    expect((await read('meta[name=description]', 'content'))!.length).toBeGreaterThan(50)
    expect(new URL((await read('link[rel=canonical]', 'href'))!).pathname).toBe(path)
    const picture = new URL((await read('meta[property="og:image"]', 'content'))!).pathname
    expect((await request.get(picture)).headers()['content-type']).toBe('image/jpeg')
  }
})

test('has a site map, robots file and app details', async ({ request }) => {
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/lessons/how-a-neural-network-works</loc>')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/lessons/how-does-electricity-flow</loc>')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/lessons/how-does-resistance-slow-a-current</loc>')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/lessons/how-does-a-battery-push-electricity</loc>')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/lessons/how-does-a-magnet-pull</loc>')
  // Topics with nothing to open yet stay out of search results.
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('light-and-optics')
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/)
  const app = await (await request.get('/manifest.webmanifest')).json()
  for (const { src } of app.icons) expect((await request.get(src)).status()).toBe(200)
})
