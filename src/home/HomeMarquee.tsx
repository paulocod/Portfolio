import { useTranslations } from 'next-intl'
import { Fragment } from 'react'
import './home-marquee.css'

type MarqueeWord = { text: string; outline: boolean }

const COPIES = ['a', 'b'] as const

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
                {word.outline ? (
                  <span className="home-marquee__outline">{word.text}</span>
                ) : (
                  word.text
                )}{' '}
                <span className="home-marquee__cross">×</span>{' '}
              </Fragment>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

export default HomeMarquee
