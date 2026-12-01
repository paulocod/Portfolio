import type { MetadataRoute } from 'next'
import { siteUrl } from '@/utils/siteUrl'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/_next/'],
    },
    sitemap: `${siteUrl.replace(/\/+$/, '')}/sitemap.xml`,
  }
}
