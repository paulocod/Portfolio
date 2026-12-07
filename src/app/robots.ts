import type { MetadataRoute } from 'next'
import { searchCrawlers, trainingCrawlers } from '@/lib/seo/aiCrawlers'
import { siteUrl } from '@/lib/utils/siteUrl'

const internalPaths = ['/api/', '/_next/']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: internalPaths },
      { userAgent: searchCrawlers, allow: '/', disallow: internalPaths },
      { userAgent: trainingCrawlers, disallow: '/' },
    ],
    sitemap: `${siteUrl.replace(/\/+$/, '')}/sitemap.xml`,
  }
}
