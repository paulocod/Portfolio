import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import Tag from '../ui/Tag'
import PostAuthor from './PostAuthor'
import PostMeta from './PostMeta'
import type { Post } from './posts'
import './journal.css'
import './post-page.css'

const PostPage = ({ post }: { post: Post }) => {
  const t = useTranslations('Journal')
  const locale = useLocale()
  const { Body } = post

  return (
    <article className="post-page" aria-labelledby="post-title">
      <header className="post-page__head">
        <div className="page-container post-page__head-inner">
          <Link
            className="post-page__back"
            href={localizedHref(locale, '/journal')}
            prefetch={false}
          >
            <span aria-hidden="true">← </span>
            {t('Post.Back')}
          </Link>
          <PostMeta post={post} minutes className="post-meta" />
          <h1 id="post-title" className="post-page__title">
            {post.title}
          </h1>
          <p className="post-page__summary">{post.summary}</p>
          <span className="post-page__by">
            <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
            <PostAuthor id={post.author} />
          </span>
        </div>
      </header>
      <div className="page-container post-page__body">
        <Body />
      </div>
    </article>
  )
}

export default PostPage
