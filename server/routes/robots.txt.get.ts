/** Written once while the site is built, because it needs the site's address. */
export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return `User-agent: *\nAllow: /\n\nSitemap: ${useRuntimeConfig(event).public.siteUrl}/sitemap.xml\n`
})
