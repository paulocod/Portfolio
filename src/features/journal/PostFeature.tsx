import Link from 'next/link'
import Tag from '../../components/ui/Tag'
import Wireframe from '../../components/wireframe/Wireframe'
import PostAuthor from './PostAuthor'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import type { PostSummary } from './posts'
import usePost from './usePost'

type Props = { post: PostSummary }

const PostFeature = ({ post }: Props) => {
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

export default PostFeature
