import type { ModuleOptions } from '@vite-pwa/nuxt'
import { site } from '../shared/site'

const DAY = 24 * 60 * 60
const BACKGROUND = '#040608'

/**
 * Installing the site and using it without a connection.
 * Data is expensive for our visitors, so only a tiny "you are offline" page is fetched ahead of time.
 * Everything else is kept when it is first used, so a lesson you opened once opens again offline.
 */
export const offline: Partial<ModuleOptions> = {
  // A new version takes over the next time the site is opened. It never reloads a lesson halfway.
  registerType: 'prompt',
  manifest: {
    id: '/',
    name: site.name,
    short_name: site.name,
    description: site.description,
    lang: 'en',
    start_url: '/',
    display: 'standalone',
    background_color: BACKGROUND,
    theme_color: BACKGROUND,
    categories: ['education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['offline/index.html'],
    // The module adds page data to this list. That must stay fresh, so only our own page is fetched ahead.
    manifestTransforms: [entries => ({ manifest: entries.filter(({ url }) => url.startsWith('offline')) })],
    navigateFallback: null,
    clientsClaim: true,
    // Vercel's build has no page data files at this point, and we don't use them here anyway.
    globStrict: false,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        // These file names change whenever their contents do, so a kept copy is always right.
        urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/_nuxt\/[^/]+$/.test(url.pathname),
        handler: 'CacheFirst',
        options: { cacheName: 'files', expiration: { maxEntries: 200, maxAgeSeconds: 60 * DAY } },
      },
      {
        // Pages and their data come fresh from the site, or from the kept copy when there is no connection.
        urlPattern: ({ url, sameOrigin }) => sameOrigin && (!url.pathname.includes('.') || url.pathname.endsWith('/_payload.json')),
        handler: 'NetworkFirst',
        options: {
          cacheName: 'pages',
          networkTimeoutSeconds: 6,
          matchOptions: { ignoreSearch: true },
          expiration: { maxEntries: 60, maxAgeSeconds: 60 * DAY },
          precacheFallback: { fallbackURL: '/offline/index.html' },
        },
      },
    ],
  },
}
