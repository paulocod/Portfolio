import Image from 'next/image'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import { formatPostDate } from '@/features/journal/lib/format'
import type { Neighbors, Post } from '@/features/journal/lib/posts'
import PostAuthor from '@/features/journal/post/PostAuthor'
import { ACCENT_LABEL, BODY } from '@/features/journal/post/styles'
import { subjectLabel } from '@/lib/content/journalSubjects'
import { isLocale, routing } from '@/lib/i18n/routing'
import BreadcrumbJsonLd from '@/lib/seo/BreadcrumbJsonLd'
import JsonLd, { postJsonLd } from '@/lib/seo/jsonLd'
import PostChapters from './PostChapters'
import PostFigure from './PostFigure'
import PostLinks from './PostLinks'
import PostNeighbors from './PostNeighbors'
import PostShare from './PostShare'
import PostToc from './PostToc'
import PostVideo from './PostVideo'
import { toSeconds } from './videoSeek'

const BACK = `inline-flex min-h-[44px] w-fit items-center font-mono text-label tracking-label text-text-2 uppercase no-underline hover:text-accent-text ${focusRing}`

const INLINE = 'flex flex-col gap-4 laptop:hidden'

const components = { Figure: PostFigure }

const PostPage = ({ post, neighbors }: { post: Post; neighbors: Neighbors }) => {
  const t = useTranslations('Journal')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const { Body, video } = post
  const chapters = video && video.chapters.length > 0 && (
    <PostChapters
      id={video.id}
      title={t('Post.Chapters')}
      chapters={video.chapters.map((chapter) => ({
        ...chapter,
        seconds: toSeconds(chapter.time),
      }))}
    />
  )
  const links = (titleId: string) =>
    post.links.length > 0 && <PostLinks links={post.links} titleId={titleId} />

  return (
    <div className="bg-bg text-text">
      <JsonLd data={postJsonLd(locale, post)} />
      <BreadcrumbJsonLd page="journal" post={{ slug: post.slug, title: post.title }} />
      <div className="page-container flex flex-col gap-5 pt-4 pb-6 laptop:gap-6 laptop:pt-6 laptop:pb-8">
        <header className="flex flex-col gap-3">
          <Link
            className={BACK}
            href={localizedHref(locale, '/journal')}
            prefetch={false}
            aria-label={t('Post.Back')}
          >
            <span>
              <span aria-hidden="true">← </span>
              {t('Title')}
            </span>
          </Link>
          <div
            className="flex flex-col items-start gap-2 font-mono text-label tracking-label text-text-2 uppercase laptop:gap-3"
            data-post-meta
          >
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <b className="text-accent-text">{subjectLabel(post.subject, locale)}</b>{' '}
              <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>{' '}
              <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
            </span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2 tracking-[0] normal-case">
              <PostAuthor id={post.author} />{' '}
              <span>{t('ReadingTime', { minutes: post.readingMinutes })}</span>
            </span>
          </div>
          <h1
            id="post-title"
            className="m-0 font-display text-h1 leading-h2 font-bold tracking-h1 normal-case"
          >
            {post.title}
          </h1>
          <p className="m-0 max-w-[var(--measure-reading)] text-body-l leading-body text-text-2">
            {post.summary}
          </p>
        </header>
        <div className="flex flex-col gap-4 laptop:grid laptop:grid-cols-[minmax(0,1fr)_340px] laptop:items-start laptop:gap-6">
          <article className="flex flex-col gap-4 laptop:min-w-0" aria-labelledby="post-title">
            {video && (
              <PostVideo
                id={video.id}
                playLabel={t('Post.Play', { title: post.title })}
                frameTitle={t('Post.Player', { title: post.title })}
                badge={t('Post.VideoBadge')}
              >
                {post.cover && (
                  <Image
                    className="object-cover"
                    src={post.cover.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 900px, 100vw"
                  />
                )}
              </PostVideo>
            )}
            {chapters && <div className={INLINE}>{chapters}</div>}
            {video && (
              <p className={`${ACCENT_LABEL} max-w-[var(--measure-reading)]`}>
                {t('Post.VideoText')}
              </p>
            )}
            <div className={BODY}>
              <Body components={components} />
            </div>
            <div className={INLINE}>
              {links('post-links-title-inline')}
              <PostShare slug={post.slug} />
            </div>
            <div className="flex max-w-[var(--measure-reading)] flex-col gap-3 laptop:flex-row laptop:items-center laptop:justify-between laptop:border-t-bw laptop:border-solid laptop:border-divider laptop:pt-4">
              <p className="m-0 hidden font-mono text-label tracking-label text-text-2 uppercase laptop:block">
                {t('Post.Talk')}
              </p>
              <ButtonLink className="w-full laptop:w-auto" href={localizedHref(locale, '/contato')}>
                {t('Post.Contact')} <span aria-hidden="true">→</span>
              </ButtonLink>
            </div>
            <PostNeighbors neighbors={neighbors} />
          </article>
          <aside className="hidden laptop:sticky laptop:top-7 laptop:flex laptop:flex-col laptop:gap-4 laptop:self-start">
            {post.headings.length > 0 && <PostToc items={post.headings} title={t('Post.Toc')} />}
            {chapters}
            {links('post-links-title')}
            <PostShare slug={post.slug} />
          </aside>
        </div>
      </div>
    </div>
  )
}

export default PostPage
