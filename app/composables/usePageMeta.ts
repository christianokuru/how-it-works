interface PageMeta {
  title: string
  description: string
  /** The picture shown when someone shares the page. */
  image?: { path: string, alt: string }
  /** Tells search engines what the page is, in schema.org words. */
  about?: Record<string, unknown>
}

const SITE_IMAGE = { path: '/share/site.jpg', alt: 'Go inside physics, chemistry, biology and computer topics' }

/** Everything search engines and chat apps need to show a page well. */
export function usePageMeta({ title, description, image = SITE_IMAGE, about }: PageMeta) {
  const { siteUrl } = useRuntimeConfig().public
  const path = useRoute().path.replace(/\/$/, '')
  const url = `${siteUrl}${path}`

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogType: 'website',
    ogImage: `${siteUrl}${image.path}`,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: image.alt,
    twitterCard: 'summary_large_image',
  })
  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: about ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', url, 'inLanguage': 'en', ...about }) }] : [],
  })
}
