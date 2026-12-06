import Image from 'next/image'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import type { PostSummary } from '@/features/journal/lib/posts'
import { cn } from '@/lib/utils/cn'

type Props = {
  post: PostSummary
  className: string
  sizes: string
  mark?: boolean
  children?: ReactNode
}

const BASE =
  'relative grid place-items-center overflow-hidden bg-[repeating-linear-gradient(135deg,var(--elevated)_0_10px,var(--surface)_10px_20px)]'

const PostMedia = ({ post, className, sizes, mark = true, children }: Props) => {
  const t = useTranslations('Journal')
  if (post.cover)
    return (
      <span className={cn(BASE, className)}>
        <Image
          className="absolute inset-0 size-full object-cover"
          src={post.cover.src}
          width={post.cover.width}
          height={post.cover.height}
          alt={post.cover.alt}
          sizes={sizes}
        />
        {children}
      </span>
    )
  return (
    <span className={cn(BASE, className)} aria-hidden="true">
      {mark && post.type === 'video' && (
        <span className="font-mono text-caption tracking-label text-text-2 uppercase">
          {t('VideoMark')}
        </span>
      )}
      {children}
    </span>
  )
}

export default PostMedia
