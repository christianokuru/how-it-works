/** Pages worth having when there is no connection, so the visitor can find their way around. */
const ALWAYS_KEEP = ['/', '/subjects']

/** The files a page lists in its HTML, so it can start without a connection. */
async function filesOf(page: string): Promise<string[]> {
  const html = await (await fetch(page)).text()
  return html.match(/\/_nuxt\/[\w.-]+\.(?:js|css|woff2)/g) ?? []
}

/** The files this page has downloaded so far, with the parts it loaded later. */
const filesHere = () => performance.getEntriesByType('resource')
  .map(({ name }) => new URL(name))
  .filter(({ origin, pathname }) => origin === location.origin && /^\/_nuxt\/[^/]+$/.test(pathname))
  .map(({ pathname }) => pathname)

/**
 * Asks the service worker to keep the current page and the pages that lead to it, so they open without a connection.
 * On a first visit the files arrive before the service worker does, so it has to be told about them.
 */
export async function keepForOffline(wayBack: readonly string[]) {
  if (!('serviceWorker' in navigator)) return
  const { active } = await navigator.serviceWorker.ready
  const pages = [...new Set([...ALWAYS_KEEP, ...wayBack, location.pathname.replace(/(.)\/$/, '$1')])]
  try {
    const files = await Promise.all(pages.map(filesOf))
    const data = pages.map(page => `${page === '/' ? '' : page}/_payload.json`)
    const urlsToCache = [...new Set([...pages, ...data, ...files.flat(), ...filesHere()])]
    active?.postMessage({ type: 'CACHE_URLS', payload: { urlsToCache } })
  }
  catch {
    // The connection dropped. The lesson is open anyway, and the next visit tries again.
  }
}
