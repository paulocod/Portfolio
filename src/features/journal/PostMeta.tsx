import { useLocale, useTranslations } from 'next-intl'
import { formatPostDate } from '@/features/journal/lib/format'
import type { PostSummary } from '@/features/journal/lib/posts'
import { subjectLabel } from '@/lib/content/journalSubjects'
import { isLocale, routing } from '@/lib/i18n/routing'

type Props = {
  post: PostSummary
  lead?: string
  minutes?: boolean
  minutesClassName?: string
}

const PostMeta = ({ post, lead, minutes = false, minutesClassName }: Props) => {
  const t = useTranslations('Journal')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  return (
    <span className="font-mono text-label tracking-label text-text-2 uppercase">
      <b className="text-accent-text">{lead ?? subjectLabel(post.subject, locale)}</b>
      {' · '}
      <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
      {minutes && (
        <span className={minutesClassName}>
          {' · '}
          {t('ReadingTime', { minutes: post.readingMinutes })}
        </span>
      )}
    </span>
  )
}

export default PostMeta
