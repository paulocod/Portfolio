import { useTranslations } from 'next-intl'
import { Fragment } from 'react'

type MarqueeWord = { text: string; outline: boolean }

export const MARQUEE_SETS = 5

const COPIES = Array.from({ length: MARQUEE_SETS }, (_, index) => `set-${index}`)

const OUTLINE = 'text-transparent [-webkit-text-stroke:var(--bw)_var(--text)]'

const HomeMarquee = () => {
  const t = useTranslations('Home')
  const words = t.raw('MarqueeWords') as MarqueeWord[]

  return (
    <div
      className="flex h-7 items-center overflow-hidden border-b-bw border-solid border-divider bg-elevated whitespace-nowrap text-text laptop:h-8"
      aria-hidden="true"
    >
      <div className="flex w-max flex-none motion-on:animate-marquee">
        {COPIES.map((copy) => (
          <span
            key={copy}
            className="flex flex-none items-center gap-4 pr-4 font-display text-[1.875rem] leading-none font-bold tracking-[-0.04em] uppercase laptop:gap-5 laptop:pr-5 laptop:text-[2.75rem]"
          >
            {words.map((word) => (
              <Fragment key={word.text}>
                <span className={word.outline ? OUTLINE : undefined}>{word.text}</span>{' '}
                <span className="text-accent-text">✕</span>{' '}
              </Fragment>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

export default HomeMarquee
