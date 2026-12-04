import { useLocale, useTranslations } from 'next-intl'
import { subjectLabel } from '../../lib/content/journalSubjects'
import { isLocale, routing } from '../../lib/i18n/routing'
import { formatPostDate } from './format'
import type { PostSummary } from './posts'
import './post-parts.css'

type Props = {
  post: PostSummary
  lead?: string
  minutes?: boolean
  className: string
}

const PostMeta = ({ post, lead, minutes = false, className }: Props) => {
  const t = useTranslations('Journal')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  return (
    <span className={className}>
      <b className="post-meta__lead">{lead ?? subjectLabel(post.subject, locale)}</b>
      {' · '}
      <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
      {minutes && (
        <span className="post-meta__minutes">
          {' · '}
          {t('ReadingTime', { minutes: post.readingMinutes })}
        </span>
      )}
    </span>
  )
}

export default PostMeta
