import { useTranslations } from 'next-intl'
import IsoScene from '../scene/IsoScene'
import './hero.css'

const Hero = () => {
  const t = useTranslations('Home')

  return (
    <section className="hero page-container grid-12" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title" className="hero__title">
          <span>Paulo</span> <span className="hero__title-outline">Campos</span>
        </h1>
        <p className="hero__lead">{t('HeroLead')}</p>
      </div>
      <div className="hero__scene">
        <IsoScene label={t('HeroSceneLabel')} />
      </div>
    </section>
  )
}

export default Hero
