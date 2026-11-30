import { useTranslations } from 'next-intl'

const SERVICES = ['Identity', 'Payments', 'Bookings', 'Devices'] as const

const CaseDiagram = () => {
  const t = useTranslations('Case')
  const d = useTranslations('Case.Diagram')
  const alt = t('Architecture.Alt')

  return (
    <figure className="case-diagram">
      <div role="img" className="case-diagram__row" aria-label={alt}>
        <span aria-hidden="true" className="case-diagram__box">
          {d('App')}
        </span>
        <span aria-hidden="true" className="case-diagram__line" />
        <span aria-hidden="true" className="case-diagram__box case-diagram__box--gateway">
          {d('Gateway')}
        </span>
        <span aria-hidden="true" className="case-diagram__line case-diagram__line--short" />
        <span aria-hidden="true" className="case-diagram__column">
          {SERVICES.map((key) => (
            <span key={key} className="case-diagram__box">
              {d(key)}
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="case-diagram__line" />
        <span aria-hidden="true" className="case-diagram__bus">
          {d('Bus')}
        </span>
        <span aria-hidden="true" className="case-diagram__line" />
        <span aria-hidden="true" className="case-diagram__column">
          {SERVICES.map((key) => (
            <span key={key} className="case-diagram__db">
              {d('Database')}
            </span>
          ))}
        </span>
      </div>
      <div role="img" className="case-diagram__stack" aria-label={alt}>
        <span aria-hidden="true" className="case-diagram__box case-diagram__box--narrow">
          {d('App')}
        </span>
        <span aria-hidden="true" className="case-diagram__drop" />
        <span aria-hidden="true" className="case-diagram__box case-diagram__box--narrow">
          {d('Gateway')}
        </span>
        <span aria-hidden="true" className="case-diagram__drop" />
        <span aria-hidden="true" className="case-diagram__grid">
          {SERVICES.map((key) => (
            <span key={key} className="case-diagram__box">
              {d(key)}
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="case-diagram__drop" />
        <span aria-hidden="true" className="case-diagram__bus">
          {d('Bus')}
        </span>
        <span aria-hidden="true" className="case-diagram__drop" />
        <span aria-hidden="true" className="case-diagram__db case-diagram__db--wide">
          {d('Shared')}
        </span>
      </div>
      <figcaption className="case-diagram__caption">{t('Architecture.Caption')}</figcaption>
    </figure>
  )
}

export default CaseDiagram
