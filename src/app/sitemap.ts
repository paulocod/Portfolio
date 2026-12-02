import type { MetadataRoute } from 'next'
import { getCaseSlugs } from '@/content/projects'
import { routing } from '@/i18n/routing'
import { getPosts } from '@/journal/posts'
import { buildSitemap } from '@/seo/sitemap'
import { siteUrl } from '@/utils/siteUrl'

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(siteUrl, getCaseSlugs(), getPosts(routing.defaultLocale))
}
