import { useTranslations } from 'next-intl'
import { Fragment } from 'react'

const OUTLINE_INDEX = 2

const HomeMarquee = () => {
  const t = useTranslations('Home')
  const words = t.raw('MarqueeWords') as string[]

  return (
    <div className="home-marquee" aria-hidden="true">
      <div className="home-marquee__text">
        {words.map((word, index) => (
          <Fragment key={word}>
            {index === OUTLINE_INDEX ? <span className="home-marquee__outline">{word}</span> : word}{' '}
            <span className="home-marquee__cross">×</span>{' '}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

export default HomeMarquee
