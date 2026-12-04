import Link from 'next/link'
import Tag from '../../components/ui/Tag'
import PostAuthor from './PostAuthor'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import type { PostSummary } from './posts'
import usePost from './usePost'

type Props = { post: PostSummary; level?: 'h2' | 'h3' }

const PostRow = ({ post, level = 'h2' }: Props) => {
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

export default PostRow
