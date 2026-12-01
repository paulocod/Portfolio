import { notFound } from 'next/navigation'
import { requireLocale } from '@/i18n/requireLocale'
import { routing } from '@/i18n/routing'
import { getPostSlugs, getPosts } from '@/journal/posts'
import { messages } from '@/messages'
import { postCard } from '@/seo/ogCard'
import { renderOgImage } from '@/seo/ogImage'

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
