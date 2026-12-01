import type { StaticImageData } from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import ButtonLink from '../ui/ButtonLink'
import AboutLayers from './AboutLayers'
import AboutNav from './AboutNav'
import AboutPhoto from './AboutPhoto'
import AboutStack from './AboutStack'
import './about.css'
import { ABOUT_PHOTO } from './photo'

type Entry = { title: string; text: string }

const number = (index: number) => String(index + 1).padStart(2, '0')

const AboutPage = ({ photo = ABOUT_PHOTO }: { photo?: StaticImageData | null }) => {
  const t = useTranslations('About')
  const locale = useLocale()
  const areas = t.raw('Areas.Items') as Entry[]
  const rules = t.raw('Philosophy.Items') as Entry[]
  const principles = t.raw('Method.Items') as string[]
  const navItems = [
    { id: 'o-que-eu-faco', label: t('Nav.Areas') },
    { id: 'stack', label: t('Nav.Stack') },
    { id: 'filosofia', label: t('Nav.Philosophy') },
    { id: 'como-penso', label: t('Nav.Method') },
  ]

  return (
    <>
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__dots" aria-hidden="true" />
        <div className="page-container about-hero__inner">
          <div className="about-hero__copy">
            <p className="about-hero__eyebrow">
              <span className="about-hero__dot" aria-hidden="true" />
              <span>
                {t('Eyebrow')} <span lang="ja">私</span>
              </span>
            </p>
            <h1 id="about-title" className="about-hero__title">
              <span>{t('TitleA')}</span> <span className="about-hero__outline">{t('TitleB')}</span>
            </h1>
            <p className="about-hero__lead">
              {t('Lead')} <span className="about-hero__more">{t('LeadMore')}</span>
            </p>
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
              <div className="about-block__head">
                <h2 id="areas-title" className="about-block__title">
                  {t('Areas.Title')}
                </h2>
                <p className="about-block__meta">{t('Areas.Meta', { count: areas.length })}</p>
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
            </section>

            <AboutStack />

            <section
              id="filosofia"
              className="about-block about-philosophy"
              aria-labelledby="philosophy-title"
            >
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
                    <h3 className="about-rule__title">{rule.title}</h3>
                    <p className="about-rule__text">{rule.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section
              id="como-penso"
              className="about-block about-method"
              aria-labelledby="method-title"
            >
              <div className="about-block__head">
                <h2 id="method-title" className="about-block__title">
                  {t('Method.Title')}
                </h2>
                <p className="about-block__meta">
                  {t('Method.Meta', { count: principles.length })}
                </p>
              </div>
              <ol className="about-steps">
                {principles.map((principle, index) => (
                  <li key={principle} className="about-step">
                    <span className="about-step__number" aria-hidden="true">
                      {number(index)}
                    </span>
                    <h3 className="about-step__title">{principle}</h3>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>

      <section className="about-cta" aria-labelledby="cta-title">
        <div className="page-container about-cta__inner">
          <h2 id="cta-title" className="about-cta__title">
            {t('Cta.Title')}
          </h2>
          <div className="about-cta__actions">
            <ButtonLink href={localizedHref(locale, '/projetos')}>{t('Cta.Projects')}</ButtonLink>
            <ButtonLink variant="secondary" href={localizedHref(locale, '/contato')}>
              {t('Cta.Contact')}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

export default AboutPage
