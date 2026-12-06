import type { MetadataRoute } from 'next'
import { getPosts } from '@/features/journal/lib/posts'
import { getCaseSlugs } from '@/lib/content/projects'
import { routing } from '@/lib/i18n/routing'
import { buildSitemap } from '@/lib/seo/sitemap'
import { siteUrl } from '@/lib/utils/siteUrl'

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(siteUrl, getCaseSlugs(), getPosts(routing.defaultLocale))
}
