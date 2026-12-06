import Link from 'next/link'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import type { PostSummary } from '@/features/journal/lib/posts'
import PostAuthor from '@/features/journal/post/PostAuthor'
import { cn } from '@/lib/utils/cn'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'
import { POST_TITLE } from './styles'
import usePostLink from './usePostLink'

type Props = { post: PostSummary; level?: 'h2' | 'h3' }

const PostRow = ({ post, level = 'h2' }: Props) => {
  const { t, href } = usePostLink(post)
  const Title = level
  return (
    <li>
      <Link
        className={cn(
          'group/row grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-t-bw border-solid border-divider py-3 text-text no-underline',
          'tablet:grid-cols-[200px_minmax(0,1fr)_auto] tablet:gap-4 tablet:py-4',
          focusRing,
        )}
        href={href}
        prefetch={false}
        data-cursor="view"
      >
        <PostMedia
          post={post}
          mark={false}
          className="aspect-[4/3] self-start border-bw border-solid border-divider tablet:aspect-[16/9]"
          sizes="200px"
        />
        <span className="flex min-w-0 flex-col gap-2">
          <PostMeta post={post} minutes minutesClassName="hidden tablet:inline" />
          <Title
            className={cn(
              POST_TITLE,
              'text-[1.625rem] leading-h2 group-hover/row:text-accent-text tablet:text-[1.875rem]',
            )}
          >
            {post.title}
          </Title>
          <span className="hidden text-body leading-body text-text-2 tablet:block">
            {post.summary}
          </span>
          <Tag variant="outline">{t(`Kinds.${post.type}`)}</Tag>
        </span>
        <PostAuthor
          id={post.author}
          className="col-start-2 justify-self-end tablet:col-auto tablet:self-center"
        />
      </Link>
    </li>
  )
}

export default PostRow
