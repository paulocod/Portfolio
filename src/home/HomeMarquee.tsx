import { useTranslations } from 'next-intl'
import { Fragment } from 'react'
import './home-marquee.css'

type MarqueeWord = { text: string; outline: boolean }

export const MARQUEE_SETS = 4

const COPIES = Array.from({ length: MARQUEE_SETS }, (_, index) => `set-${index}`)

const HomeMarquee = () => {
  const t = useTranslations('Home')
  const words = t.raw('MarqueeWords') as MarqueeWord[]

  return (
    <div className="home-marquee" aria-hidden="true">
      <div className="home-marquee__track">
        {COPIES.map((copy) => (
          <span key={copy} className="home-marquee__text">
            {words.map((word) => (
              <Fragment key={word.text}>
                <span className={word.outline ? 'home-marquee__outline' : undefined}>
                  {word.text}
                </span>{' '}
                <span className="home-marquee__cross">✕</span>{' '}
              </Fragment>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

export default HomeMarquee
