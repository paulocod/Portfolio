import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import MagneticButton from '@/components/ui/MagneticButton'
import { arrowLink, arrowLinkText, dotGrid } from '@/components/ui/styles'
import IsoScene from '@/lib/scene/IsoScene'
import { cn } from '@/lib/utils/cn'
import HomeMarquee from './HomeMarquee'

const Hero = () => {
  const t = useTranslations('Home')
  const contact = useTranslations('Contact')
  const locale = useLocale()

  return (
    <>
      <section
        className="relative isolate overflow-hidden border-b-bw border-solid border-divider bg-bg laptop:min-h-[760px]"
        aria-labelledby="hero-title"
      >
        <div className={cn(dotGrid, 'opacity-40')} aria-hidden="true" />
        <svg
          className="pointer-events-none absolute inset-0 hidden size-full opacity-[0.07] laptop:block"
          aria-hidden="true"
          focusable="false"
        >
          <filter id="hero-noise">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-noise)" />
        </svg>
        <div className="page-container flex flex-col gap-3 pt-5 pb-6 laptop:gap-4 laptop:pt-7">
          <p className="relative z-1 m-0 flex items-center gap-2 font-mono text-label tracking-label text-text-2 uppercase laptop:gap-3">
            <span
              className="inline-block size-[10px] rounded-full bg-accent laptop:size-[12px]"
              aria-hidden="true"
            />
            <span>
              {t('HeroEyebrow')} · <span lang="ja">表紙</span>
            </span>
          </p>
          <h1
            id="hero-title"
            className="relative z-1 m-0 -ml-1 font-display text-[min(var(--text-display-xl),21.5vw)] leading-display-xl font-bold tracking-[-0.055em] whitespace-nowrap text-text uppercase laptop:-ml-2 laptop:text-[min(12.25rem,13.6vw)] laptop:leading-[0.84] [&>span]:block"
          >
            <span>Paulo</span>{' '}
            <span className="ml-5 text-transparent [-webkit-text-stroke:var(--bw)_var(--text)] laptop:ml-9 laptop:[-webkit-text-stroke:3px_var(--text)] light:text-bg">
              Campos
            </span>
          </h1>
          <div className="relative z-1 flex max-w-[520px] flex-col gap-3 laptop:gap-2 laptop:pt-3">
            <p className="m-0 font-display text-h3 leading-h3 font-medium tracking-h3 text-text">
              {t('HeroLead')}
            </p>
            <p className="m-0 font-body text-body leading-body text-text-2">{t('HeroBody')}</p>
          </div>
          <div className="relative z-1 flex flex-col gap-3 laptop:pt-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 laptop:gap-y-4">
              <MagneticButton>
                <ButtonLink href={localizedHref(locale, '/projetos')}>
                  {t('HeroCtaProjects')} <span aria-hidden="true">→</span>
                </ButtonLink>
              </MagneticButton>
              <Link
                className={cn(arrowLink, 'text-[0.8125rem]')}
                href={localizedHref(locale, '/contato')}
                prefetch={false}
              >
                <span className={arrowLinkText}>{t('HeroCtaTalk')}</span>
              </Link>
            </div>
            <p className="m-0 flex items-center gap-2 font-mono text-label text-text-2">
              <span className="block size-2 rounded-full bg-success" aria-hidden="true" />
              {contact('Status')}
            </p>
          </div>
          <div className="my-1 max-tablet:mx-[calc(-1*var(--page-margin))] laptop:absolute laptop:top-[calc(var(--spacing-5)+var(--spacing-1))] laptop:right-[max(calc(var(--spacing-5)+var(--spacing-2)),calc((100%-1440px)/2+var(--spacing-5)+var(--spacing-2)))] laptop:z-0 laptop:m-0 laptop:w-[min(600px,52vw)]">
            <IsoScene label={t('HeroSceneLabel')} />
          </div>
        </div>
      </section>
      <HomeMarquee />
    </>
  )
}

export default Hero
