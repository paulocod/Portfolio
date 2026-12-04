import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import type { Neighbors } from './posts'

const PostNeighbors = ({ neighbors }: { neighbors: Neighbors }) => {
  const t = useTranslations('Journal.Post')
  const locale = useLocale()
  const { older, newer } = neighbors
  if (!older && !newer) return null
  return (
    <nav className="post-neighbors" aria-label={t('Neighbors')}>
      {older && (
        <Link
          className="post-neighbors__link post-neighbors__link--previous"
          href={localizedHref(locale, `/journal/${older.slug}`)}
          prefetch={false}
          rel="prev"
        >
          <span className="post-neighbors__label">
            <span aria-hidden="true">← </span>
            {t('Previous')}
          </span>{' '}
          <span className="post-neighbors__title">{older.title}</span>
        </Link>
      )}
      {newer && (
        <Link
          className="post-neighbors__link post-neighbors__link--next"
          href={localizedHref(locale, `/journal/${newer.slug}`)}
          prefetch={false}
          rel="next"
        >
          <span className="post-neighbors__label">
            {t('Next')}
            <span aria-hidden="true"> →</span>
          </span>{' '}
          <span className="post-neighbors__title">{newer.title}</span>
        </Link>
      )}
    </nav>
  )
}

export default PostNeighbors
