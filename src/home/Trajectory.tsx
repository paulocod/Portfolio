import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import SectionHead from './SectionHead'
import './home-trajectory.css'

type Stop = { year: string; role: string; place: string; current: boolean }

const Trajectory = () => {
  const t = useTranslations('Home')
  const locale = useLocale()
  const stops = t.raw('Trajectory.Stops') as Stop[]

  return (
    <section className="home-section trajectory" aria-labelledby="trajectory-title">
      <div className="page-container">
        <SectionHead
          id="trajectory-title"
          title={t('Trajectory.Title')}
          eyebrow={t('Trajectory.Eyebrow')}
          jp="経歴"
          href={localizedHref(locale, '/experiencia')}
          linkLabel={t('Trajectory.All')}
        />
        <ol className="trajectory__list">
          {stops.map((stop) => (
            <li
              key={`${stop.role}-${stop.place}`}
              className={
                stop.current ? 'trajectory__stop trajectory__stop--current' : 'trajectory__stop'
              }
            >
              <span className="trajectory__dot" aria-hidden="true" />
              <span className="trajectory__when">
                {stop.current ? `${stop.year} · ${t('Trajectory.Now')}` : stop.year}
              </span>
              <span className="trajectory__role">{stop.role}</span>
              <span className="trajectory__place">{stop.place}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Trajectory
