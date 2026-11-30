import type { MetadataRoute } from 'next'
import { siteUrl } from '@/utils/siteUrl'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteUrl

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/_next/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
