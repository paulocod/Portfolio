import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import MagneticButton from '../motion/MagneticButton'
import ButtonLink from '../ui/ButtonLink'
import './hero.css'
import HeroScene from './HeroScene'
import HeroStory from './HeroStory'
import HomeMarquee from './HomeMarquee'

const Hero = () => {
  const t = useTranslations('Home')
  const contact = useTranslations('Contact')
  const locale = useLocale()

  return (
    <HeroStory band={<HomeMarquee />}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__dots" aria-hidden="true" />
        <svg className="hero__noise" aria-hidden="true" focusable="false">
          <filter id="hero-noise">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-noise)" />
        </svg>
        <div className="hero__inner page-container">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            <span>
              {t('HeroEyebrow')} · <span lang="ja">表紙</span>
            </span>
          </p>
          <h1 id="hero-title" className="hero__title">
            <span>Paulo</span> <span className="hero__title-outline">Campos</span>
          </h1>
          <div className="hero__intro">
            <p className="hero__lead">{t('HeroLead')}</p>
            <p className="hero__body">{t('HeroBody')}</p>
          </div>
          <div className="hero__actions">
            <div className="hero__buttons">
              <MagneticButton>
                <ButtonLink className="hero__cta" href={localizedHref(locale, '/projetos')}>
                  {t('HeroCtaProjects')} <span aria-hidden="true">→</span>
                </ButtonLink>
              </MagneticButton>
              <Link
                className="hero__talk"
                href={localizedHref(locale, '/contato')}
                prefetch={false}
              >
                <span className="hero__talk-text">{t('HeroCtaTalk')}</span>
              </Link>
            </div>
            <p className="hero__status">
              <span className="hero__status-dot" aria-hidden="true" />
              {contact('Status')}
            </p>
          </div>
          <div className="hero__scene">
            <HeroScene label={t('HeroSceneLabel')} />
          </div>
        </div>
      </section>
    </HeroStory>
  )
}

export default Hero
