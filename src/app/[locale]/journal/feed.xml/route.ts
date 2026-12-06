import { buildFeed } from '@/features/journal/lib/feed'
import { getPosts } from '@/features/journal/lib/posts'
import { isLocale, routing } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'

export const dynamic = 'force-static'

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) => {
  const { locale } = await params
  if (!isLocale(locale)) return new Response(null, { status: 404 })
  return new Response(buildFeed(locale, getPosts(locale), siteUrl), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
