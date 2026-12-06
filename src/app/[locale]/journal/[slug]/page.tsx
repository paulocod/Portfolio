import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getNeighbors, getPost, getPostSlugs } from '@/features/journal/lib/posts'
import PostPage from '@/features/journal/post/PostPage'
import { getAuthor } from '@/lib/content/journalAuthors'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { requireLocale } from '@/lib/i18n/requireLocale'
import { routing } from '@/lib/i18n/routing'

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
