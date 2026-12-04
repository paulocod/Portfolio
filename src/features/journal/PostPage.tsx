import Image from 'next/image'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import ButtonLink from '../../components/ui/ButtonLink'
import Tag from '../../components/ui/Tag'
import { subjectLabel } from '../../lib/content/journalSubjects'
import { isLocale, routing } from '../../lib/i18n/routing'
import { formatPostDate } from './format'
import PostAuthor from './PostAuthor'
import PostChapters from './PostChapters'
import PostFigure from './PostFigure'
import PostLinks from './PostLinks'
import PostNeighbors from './PostNeighbors'
import PostShare from './PostShare'
import PostToc from './PostToc'
import PostVideo from './PostVideo'
import type { Neighbors, Post } from './posts'
import { toSeconds } from './videoSeek'
import './journal.css'
import JsonLd, { postJsonLd } from '../../lib/seo/jsonLd'
import './post-page.css'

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
    <div className="post-page">
      <JsonLd data={postJsonLd(locale, post)} />
      <div className="page-container post-page__inner">
        <header className="post-page__head">
          <Link
            className="post-page__back"
            href={localizedHref(locale, '/journal')}
            prefetch={false}
            aria-label={t('Post.Back')}
          >
            <span>
              <span aria-hidden="true">← </span>
              {t('Title')}
            </span>
          </Link>
          <div className="post-page__meta">
            <span className="post-page__tags">
              <b className="post-page__subject">{subjectLabel(post.subject, locale)}</b>{' '}
              <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>{' '}
              <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
            </span>
            <span className="post-page__byline">
              <PostAuthor id={post.author} />{' '}
              <span className="post-page__minutes">
                {t('ReadingTime', { minutes: post.readingMinutes })}
              </span>
            </span>
          </div>
          <h1 id="post-title" className="post-page__title">
            {post.title}
          </h1>
          <p className="post-page__summary">{post.summary}</p>
        </header>
        <div className="post-page__layout">
          <article className="post-page__main" aria-labelledby="post-title">
            {video && (
              <PostVideo
                id={video.id}
                playLabel={t('Post.Play', { title: post.title })}
                frameTitle={t('Post.Player', { title: post.title })}
                badge={t('Post.VideoBadge')}
              >
                {post.cover && (
                  <Image
                    className="post-video__cover"
                    src={post.cover.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 900px, 100vw"
                  />
                )}
              </PostVideo>
            )}
            {chapters && <div className="post-page__inline">{chapters}</div>}
            {video && <p className="post-page__label">{t('Post.VideoText')}</p>}
            <div className="post-body">
              <Body components={components} />
            </div>
            <div className="post-page__inline">
              {links('post-links-title-inline')}
              <PostShare slug={post.slug} />
            </div>
            <div className="post-cta">
              <p className="post-cta__text">{t('Post.Talk')}</p>
              <ButtonLink className="post-cta__button" href={localizedHref(locale, '/contato')}>
                {t('Post.Contact')} <span aria-hidden="true">→</span>
              </ButtonLink>
            </div>
            <PostNeighbors neighbors={neighbors} />
          </article>
          <aside className="post-page__side">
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
