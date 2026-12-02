import { useLocale, useTranslations } from 'next-intl'
import { getRoles, type Role } from '../content/roles'
import { isLocale, routing } from '../i18n/routing'
import { localizedHref } from '../layout/nav'
import SectionHead from './SectionHead'
import TrajectoryTrack from './TrajectoryTrack'
import './home-trajectory.css'

const STOPS = 4

const Trajectory = ({ roles: given }: { roles?: readonly Role[] }) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const roles = (given ?? getRoles(locale)).slice(0, STOPS)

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
        <TrajectoryTrack stops={roles.length}>
          <span className="trajectory__line trajectory__rail" aria-hidden="true" />
          <span className="trajectory__line trajectory__fill" aria-hidden="true" />
          <ol className="trajectory__list">
            {roles.map((role) => (
              <li
                key={role.slug}
                className={
                  role.current ? 'trajectory__stop trajectory__stop--current' : 'trajectory__stop'
                }
              >
                <span className="trajectory__dot" aria-hidden="true" />
                <span className="trajectory__when">
                  {role.start} — {role.current ? t('Trajectory.Now') : role.end}
                </span>
                <span className="trajectory__company">{role.company}</span>
                <span className="trajectory__role">{role.shortTitle}</span>
                <span className="trajectory__headline">{role.headline}</span>
              </li>
            ))}
          </ol>
        </TrajectoryTrack>
      </div>
    </section>
  )
}

export default Trajectory
