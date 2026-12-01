import { useTranslations } from 'next-intl'
import './journal.css'

const ROWS = [0, 1, 2]

const JournalSkeleton = () => {
  const t = useTranslations('Journal')
  return (
    <div className="page-container journal-skeleton" role="status" aria-busy="true">
      <span className="visually-hidden">{t('Loading')}</span>
      {ROWS.map((row) => (
        <div key={row} className="journal-skeleton__row" aria-hidden="true">
          <span className="journal-skeleton__block journal-skeleton__thumb" />
          <span className="journal-skeleton__lines">
            <span className="journal-skeleton__block journal-skeleton__meta" />
            <span className="journal-skeleton__block journal-skeleton__title" />
            <span className="journal-skeleton__block journal-skeleton__text" />
          </span>
        </div>
      ))}
    </div>
  )
}

export default JournalSkeleton
