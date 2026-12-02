import Image from 'next/image'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import type { PostSummary } from './posts'
import './post-parts.css'

type Props = {
  post: PostSummary
  className: string
  sizes: string
  mark?: boolean
  children?: ReactNode
}

const PostMedia = ({ post, className, sizes, mark = true, children }: Props) => {
  const t = useTranslations('Journal')
  if (post.cover)
    return (
      <span className={`post-media ${className}`}>
        <Image
          className="post-media__img"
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
    <span className={`post-media post-media--empty ${className}`} aria-hidden="true">
      {mark && post.type === 'video' && <span className="post-media__mark">{t('VideoMark')}</span>}
      {children}
    </span>
  )
}

export default PostMedia
