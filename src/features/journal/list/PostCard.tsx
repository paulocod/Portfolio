import Link from 'next/link'
import Tag from '@/components/ui/Tag'
import Wireframe from '@/components/wireframe/Wireframe'
import type { PostSummary } from '@/features/journal/lib/posts'
import PostAuthor from '@/features/journal/post/PostAuthor'
import { cn } from '@/lib/utils/cn'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import { CARD_LINK, POST_TITLE, WIRE, WIRE_ICON } from './styles'
import usePostLink from './usePostLink'

type Props = { post: PostSummary }

const PostCard = ({ post }: Props) => {
  const { t, href } = usePostLink(post)
  return (
    <li className="flex">
      <Link
        className={cn(CARD_LINK, 'flex-1')}
        href={href}
        prefetch={false}
        data-wireframe-card
        data-cursor="view"
      >
        <PostMedia
          post={post}
          className="aspect-[16/8] border-b-bw border-solid border-divider"
          sizes="(min-width: 1024px) 30vw, 50vw"
        >
          <span className={WIRE} data-post-wire aria-hidden="true">
            <Wireframe className={WIRE_ICON} />
          </span>
        </PostMedia>
        <span className="flex flex-1 flex-col gap-2 px-4 py-3">
          <PostMeta post={post} />
          <h2 className={cn(POST_TITLE, 'text-[1.625rem] leading-h2')}>{post.title}</h2>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
          <PostAuthor id={post.author} className="mt-auto self-end pt-1" />
        </span>
      </Link>
    </li>
  )
}

export default PostCard
