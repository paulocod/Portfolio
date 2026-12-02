import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import Wireframe from '../projects/Wireframe'
import Tag from '../ui/Tag'
import PostAuthor from './PostAuthor'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import type { PostSummary } from './posts'

type Props = { post: PostSummary }

const usePost = (post: PostSummary) => {
  const t = useTranslations('Journal')
  const locale = useLocale()
  return { t, href: localizedHref(locale, `/journal/${post.slug}`) }
}

export const PostFeature = ({ post }: Props) => {
  const { t, href } = usePost(post)
  const titleId = `feature-${post.slug}-title`
  return (
    <article className="post-feature" aria-labelledby={titleId}>
      <Link className="post-feature__link" href={href} prefetch={false}>
        <PostMedia
          post={post}
          className="post-feature__media"
          sizes="(min-width: 1024px) 55vw, 100vw"
        >
          <span className="post-card__wire" aria-hidden="true">
            <Wireframe />
          </span>
        </PostMedia>
        <span className="post-feature__body">
          <PostMeta post={post} lead={t('Latest')} minutes className="post-meta" />
          <h2 id={titleId} className="post-feature__title">
            {post.title}
          </h2>
          <span className="post-feature__summary">{post.summary}</span>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
          <PostAuthor id={post.author} />
        </span>
      </Link>
    </article>
  )
}

export const PostCard = ({ post }: Props) => {
  const { t, href } = usePost(post)
  return (
    <li className="post-card">
      <Link className="post-card__link" href={href} prefetch={false}>
        <PostMedia post={post} className="post-card__media" sizes="(min-width: 1024px) 30vw, 50vw">
          <span className="post-card__wire" aria-hidden="true">
            <Wireframe />
          </span>
        </PostMedia>
        <span className="post-card__body">
          <PostMeta post={post} className="post-meta" />
          <h2 className="post-card__title">{post.title}</h2>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
          <PostAuthor id={post.author} />
        </span>
      </Link>
    </li>
  )
}

export const PostRow = ({ post, level = 'h2' }: Props & { level?: 'h2' | 'h3' }) => {
  const { t, href } = usePost(post)
  const Title = level
  return (
    <li className="post-row">
      <Link className="post-row__link" href={href} prefetch={false}>
        <PostMedia post={post} className="post-row__thumb" sizes="200px" />
        <span className="post-row__body">
          <PostMeta post={post} minutes className="post-meta" />
          <Title className="post-row__title">{post.title}</Title>
          <span className="post-row__summary">{post.summary}</span>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
        </span>
        <PostAuthor id={post.author} />
      </Link>
    </li>
  )
}
