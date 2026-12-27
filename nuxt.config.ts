import { offline } from './config/offline'
import { site } from './shared/site'
import { subjects } from './shared/subjects'

/** Vercel tells the build which address the site will have. Another host can set NUXT_SITE_URL. */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl = process.env.NUXT_SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:4173')

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/eslint', 'nuxt-security', '@nuxtjs/sitemap', '@vite-pwa/nuxt'],
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en', class: 'dark' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }, { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' }],
      meta: [
        { name: 'theme-color', content: '#040608' },
        { name: 'color-scheme', content: 'dark' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  site: { url: siteUrl, name: site.name },
  // The site is dark only, so there is no theme switch to load.
  ui: { colorMode: false, fonts: false, theme: { colors: ['primary', 'error', 'warning', 'neutral'] } },
  runtimeConfig: { public: { siteUrl } },
  // Every page is a static file. Moving to another host only means copying files.
  routeRules: { '/**': { prerender: true, headers: { 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), display-capture=()' } } },
  compatibilityDate: '2026-12-27',
  nitro: { prerender: { crawlLinks: true, routes: ['/', '/subjects', '/robots.txt', '/sitemap.xml'], failOnError: true } },
  typescript: { strict: true },
  eslint: { config: { stylistic: true } },
  icon: { clientBundle: { scan: true, icons: subjects.map(({ icon }) => icon.replace('i-lucide-', 'lucide:')) }, provider: 'none' },
  pwa: offline,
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
  sitemap: { zeroRuntime: true },
})
