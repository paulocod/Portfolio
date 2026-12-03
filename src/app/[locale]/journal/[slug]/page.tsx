import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAuthor } from '@/content/journalAuthors'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import { requireLocale } from '@/i18n/requireLocale'
import { routing } from '@/i18n/routing'
import PostPage from '@/journal/PostPage'
import { getNeighbors, getPost, getPostSlugs } from '@/journal/posts'

type Params = Promise<{ locale: string; slug: string }>

export const dynamicParams = false

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => getPostSlugs().map((slug) => ({ locale, slug })))

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const { locale, slug } = await params
  const post = await getPost(requireLocale(locale), slug)
  if (!post) notFound()
  return localizedMetadata(
    params,
    `/journal/${slug}`,
    { key: 'post', title: post.title },
    {
      description: post.summary,
      article: { publishedTime: post.date, authors: [getAuthor(post.author).name] },
    },
  )
}

export default async function JournalPost({ params }: { params: Params }) {
  const { locale: raw, slug } = await params
  const locale = requireLocale(raw)
  const post = await getPost(locale, slug)
  if (!post) notFound()
  return <PostPage post={post} neighbors={getNeighbors(locale, slug)} />
}
