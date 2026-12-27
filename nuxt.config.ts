export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/eslint', 'nuxt-security'],
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en', class: 'dark' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'theme-color', content: '#040608' },
        { name: 'color-scheme', content: 'dark' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  // The site is dark only, so there is no theme switch to load.
  ui: { colorMode: false, fonts: false, theme: { colors: ['primary', 'error', 'warning', 'neutral'] } },
  // Every page is a static file. Moving to another host only means copying files.
  routeRules: { '/**': { prerender: true, headers: { 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), display-capture=()' } } },
  compatibilityDate: '2026-12-27',
  nitro: { prerender: { crawlLinks: true, routes: ['/', '/lessons'], failOnError: true } },
  typescript: { strict: true },
  eslint: { config: { stylistic: true } },
  icon: { clientBundle: { scan: true }, provider: 'none' },
  // Everything the site loads comes from the site itself. Nuxt adds a hash for each inline script.
  security: {
    headers: {
      contentSecurityPolicy: {
        'default-src': ['\'self\''],
        'connect-src': ['\'self\''],
        'font-src': ['\'self\''],
        'img-src': ['\'self\'', 'data:', 'blob:'],
        'style-src': ['\'self\'', '\'unsafe-inline\''],
        'worker-src': ['\'self\'', 'blob:'],
        'frame-ancestors': ['\'none\''],
      },
      xFrameOptions: 'DENY',
    },
  },
})
