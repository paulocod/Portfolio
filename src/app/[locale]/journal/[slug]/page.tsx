import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { buildAlternates } from '@/i18n/alternates'
import { requireLocale } from '@/i18n/requireLocale'
import { routing } from '@/i18n/routing'
import PostPage from '@/journal/PostPage'
import { getPost, getPostSlugs } from '@/journal/posts'
import { siteUrl } from '@/utils/siteUrl'

type Params = Promise<{ locale: string; slug: string }>

export const dynamicParams = false

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => getPostSlugs().map((slug) => ({ locale, slug })))

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const { locale: raw, slug } = await params
  const locale = requireLocale(raw)
  const post = await getPost(locale, slug)
  if (!post) notFound()
  return {
    title: `${post.title} · Journal · Paulo Campos`,
    description: post.summary,
    alternates: buildAlternates(siteUrl, locale, `/journal/${slug}`),
  }
}

export default async function JournalPost({ params }: { params: Params }) {
  const { locale: raw, slug } = await params
  const post = await getPost(requireLocale(raw), slug)
  if (!post) notFound()
  return <PostPage post={post} />
}
