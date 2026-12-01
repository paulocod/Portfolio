import type { StaticImageData } from 'next/image'
import { useTranslations } from 'next-intl'
import AboutLayers from './AboutLayers'
import AboutNav from './AboutNav'
import AboutPhoto from './AboutPhoto'
import AboutStack from './AboutStack'
import './about.css'
import { ABOUT_PHOTO } from './photo'

type Milestone = { value: string; label: string }
type Entry = { title: string; text: string }

const CHIP_VARIANTS = ['outline', 'accent', 'outline', 'outline', 'light', 'outline', 'dashed']

const number = (index: number) => String(index + 1).padStart(2, '0')

const AboutPage = ({ photo = ABOUT_PHOTO }: { photo?: StaticImageData | null }) => {
  const t = useTranslations('About')
  const milestones = t.raw('Milestones') as Milestone[]
  const areas = t.raw('Areas.Items') as Entry[]
  const rules = t.raw('Philosophy.Items') as Entry[]
  const interests = t.raw('Interests.Items') as string[]
  const steps = t.raw('Method.Items') as Entry[]
  const navItems = [
    { id: 'o-que-eu-faco', label: t('Areas.Title') },
    { id: 'stack', label: t('Stack.Title') },
    { id: 'filosofia', label: t('Philosophy.Title') },
    { id: 'interesses', label: t('Interests.Title') },
    { id: 'como-trabalho', label: t('Method.Title') },
  ]

  return (
    <>
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__dots" aria-hidden="true" />
        <div className="page-container about-hero__inner">
          <div className="about-hero__copy">
            <p className="about-hero__eyebrow">
              {t('Eyebrow')} <span lang="ja">自己紹介</span>
            </p>
            <h1 id="about-title" className="about-hero__title">
              <span>{t('TitleA')}</span> <span className="about-hero__outline">{t('TitleB')}</span>
            </h1>
            <p className="about-hero__lead">{t('Lead')}</p>
            <ul className="about-hero__milestones" aria-label={t('MilestonesLabel')}>
              {milestones.map((item) => (
                <li key={item.label}>
                  <b>{item.value}</b> {item.label}
                </li>
              ))}
            </ul>
          </div>
          <AboutLayers>
            <AboutPhoto photo={photo} alt={t('Photo.Alt')} placeholder={t('Photo.Placeholder')} />
          </AboutLayers>
        </div>
      </section>

      <div className="about-shell">
        <div className="page-container about-body">
          <AboutNav items={navItems} label={t('NavLabel')} />
          <div className="about-content">
            <section
              id="o-que-eu-faco"
              className="about-block about-areas-block"
              aria-labelledby="areas-title"
            >
              <div className="page-container">
                <div className="about-block__head">
                  <h2 id="areas-title" className="about-block__title">
                    {t('Areas.Title')}
                  </h2>
                </div>
                <ol className="about-areas">
                  {areas.map((area, index) => (
                    <li key={area.title} className="about-area">
                      <span className="about-area__number" aria-hidden="true">
                        {number(index)}
                      </span>
                      <h3 className="about-area__title">{area.title}</h3>
                      <p className="about-area__text">{area.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <AboutStack />

            <section
              id="filosofia"
              className="about-block about-philosophy"
              aria-labelledby="philosophy-title"
            >
              <div className="page-container">
                <div className="about-block__head">
                  <h2 id="philosophy-title" className="about-block__title">
                    {t('Philosophy.Title')}
                  </h2>
                  <p className="about-block__meta">{t('Philosophy.Meta')}</p>
                </div>
                <ol className="about-rules">
                  {rules.map((rule, index) => (
                    <li key={rule.title} className="about-rule">
                      <span className="about-rule__number" aria-hidden="true">
                        {number(index)}
                      </span>
                      <div>
                        <h3 className="about-rule__title">{rule.title}</h3>
                        <p className="about-rule__text">{rule.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section
              id="interesses"
              className="about-block about-interests"
              aria-labelledby="interests-title"
            >
              <div className="page-container">
                <div className="about-block__head">
                  <h2 id="interests-title" className="about-block__title">
                    {t('Interests.Title')}
                  </h2>
                  <p className="about-block__meta">{t('Interests.Meta')}</p>
                </div>
                <ul className="about-chips">
                  {interests.map((label, index) => (
                    <li
                      key={label}
                      className={`about-chip about-chip--${CHIP_VARIANTS[index] ?? 'outline'}`}
                    >
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section
              id="como-trabalho"
              className="about-block about-method"
              aria-labelledby="method-title"
            >
              <div className="page-container about-method__inner">
                <h2 id="method-title" className="about-block__title">
                  {t('Method.Title')}
                </h2>
                <ol className="about-steps">
                  {steps.map((step, index) => (
                    <li key={step.title} className="about-step">
                      <span className="about-step__number" aria-hidden="true">
                        {number(index)}
                      </span>
                      <h3 className="about-step__title">{step.title}</h3>
                      <p className="about-step__text">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}

export default AboutPage
