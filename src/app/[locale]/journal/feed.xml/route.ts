import { isLocale, routing } from '@/i18n/routing'
import { buildFeed } from '@/journal/feed'
import { getPosts } from '@/journal/posts'
import { siteUrl } from '@/utils/siteUrl'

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
