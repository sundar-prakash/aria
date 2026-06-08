import type { MetadataRoute } from 'next'

/**
 * Next.js Metadata Route for robots.txt configuration.
 * Disallows search engine indexing on authenticated/app-specific paths.
 */
export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/dashboard', '/interview', '/api'],
    },
    sitemap: `${appUrl}/sitemap.xml`,
  }
}
