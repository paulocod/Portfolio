import { getPostMarkdown, getPostSlugs } from '@/features/journal/lib/posts'
import { isLocale, routing } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'

export const dynamic = 'force-static'

export const dynamicParams = false

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => getPostSlugs().map((slug) => ({ locale, slug })))

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ locale: string; slug: string }> },
) => {
  const { locale, slug } = await params
  const markdown = isLocale(locale) ? getPostMarkdown(locale, slug, siteUrl) : null
  if (markdown === null) return new Response(null, { status: 404 })
  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
