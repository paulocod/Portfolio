import { notFound } from 'next/navigation'
import { getPostSlugs, getPosts } from '@/features/journal/lib/posts'
import { requireLocale } from '@/lib/i18n/requireLocale'
import { routing } from '@/lib/i18n/routing'
import { postCard } from '@/lib/seo/og/ogCard'
import { renderOgImage } from '@/lib/seo/og/ogImage'
import { messages } from '@/messages'

export const alt = messages[routing.defaultLocale].Seo.Og.PostAlt

export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export const dynamicParams = false

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => getPostSlugs().map((slug) => ({ locale, slug })))

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale: raw, slug } = await params
  const locale = requireLocale(raw)
  const post = getPosts(locale).find((item) => item.slug === slug)
  if (!post) notFound()
  return renderOgImage(postCard(locale, post))
}
