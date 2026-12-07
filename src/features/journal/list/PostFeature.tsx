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

const PostFeature = ({ post }: Props) => {
  const { t, href } = usePostLink(post)
  const titleId = `feature-${post.slug}-title`
  return (
    <article aria-labelledby={titleId}>
      <Link
        className={cn(CARD_LINK, 'laptop:grid laptop:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]')}
        href={href}
        prefetch={false}
        data-wireframe-card
        data-cursor="view"
      >
        <PostMedia
          post={post}
          className="min-h-[340px] border-b-bw border-solid border-divider laptop:border-r-bw laptop:border-b-0"
          sizes="(min-width: 1024px) 55vw, 100vw"
        >
          <span className={WIRE} data-post-wire aria-hidden="true">
            <Wireframe className={WIRE_ICON} />
          </span>
        </PostMedia>
        <span className="flex flex-1 flex-col gap-3 p-5">
          <PostMeta post={post} lead={t('Latest')} minutes />
          <h2 id={titleId} className={cn(POST_TITLE, 'text-[2.75rem] leading-none')}>
            {post.title}
          </h2>
          <span className="text-body leading-body text-text-2">{post.summary}</span>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
          <PostAuthor id={post.author} className="mt-auto self-end pt-1" />
        </span>
      </Link>
    </article>
  )
}

export default PostFeature
