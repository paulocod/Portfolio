import Link from 'next/link'
import Tag from '../../components/ui/Tag'
import Wireframe from '../../components/wireframe/Wireframe'
import PostAuthor from './PostAuthor'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import type { PostSummary } from './posts'
import usePost from './usePost'

type Props = { post: PostSummary }

const PostCard = ({ post }: Props) => {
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

export default PostCard
