import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import { arrowLink, arrowLinkText, dotGrid } from '@/components/ui/styles'
import Wireframe from '@/components/wireframe/Wireframe'
import { pageDescription } from '@/lib/i18n/descriptions'
import { isLocale, routing } from '@/lib/i18n/routing'
import { pageTitle } from '@/lib/i18n/titles'
import { cn } from '@/lib/utils/cn'

type Props = {
  glitchClassName?: string
}

const NotFoundPage = ({ glitchClassName }: Props) => {
  const t = useTranslations('NotFound')
  const locale = useLocale()
  const alternate = locale === 'pt' ? 'en' : 'pt'
  const titleLocale = isLocale(locale) ? locale : routing.defaultLocale

  return (
    <section
      className={cn(
        'relative min-h-[640px] overflow-hidden bg-bg text-text [--font-glitch:var(--font-rubik-glitch),system-ui,sans-serif] laptop:min-h-[760px]',
        glitchClassName,
      )}
      aria-labelledby="notfound-title"
    >
      <title>{pageTitle(titleLocale, { key: 'notFound' })}</title>
      <meta name="description" content={pageDescription(titleLocale, { key: 'notFound' })} />
      <meta name="robots" content="noindex" />
      <div className={dotGrid} aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-[74px] right-3 z-2 aspect-square w-[160px] laptop:top-[90px] laptop:right-[max(60px,calc((100%-1440px)/2+60px))] laptop:z-0 laptop:w-[clamp(260px,29.17vw,420px)]"
        aria-hidden="true"
      >
        <svg
          className="block size-full fill-accent"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="100" cy="100" r="96" />
        </svg>
        <div className="absolute inset-[15%] [&_.wireframe]:block [&_.wireframe]:size-full laptop:[&_.wireframe_path]:[stroke-width:3.5px]">
          <Wireframe />
        </div>
      </div>
      <div className="page-container relative z-1 flex flex-col gap-4 py-6 laptop:py-8">
        <p className="m-0 font-mono text-[0.75rem] leading-[1.5] tracking-label text-text-2 uppercase">
          {t('Eyebrow')}
          <span className="hidden laptop:inline">
            {t('EyebrowSeparator')}
            <span lang={alternate}>{t('EyebrowAlt')}</span>
          </span>
        </p>
        <p
          className="m-0 font-glitch text-[9.375rem] leading-[0.85] tracking-[-0.02em] text-text laptop:text-[min(22.5rem,25vw)]"
          aria-hidden="true"
        >
          {t('Numeral')}
        </p>
        <h1
          id="notfound-title"
          className="m-0 font-display text-[2.25rem] leading-[0.95] font-bold tracking-[-0.04em] laptop:max-w-[min(640px,calc(100%-clamp(260px,29.17vw,420px)-var(--spacing-8)))] laptop:text-[2.75rem] laptop:leading-none"
        >
          {t('Heading')}
        </h1>
        <p className="m-0 font-body text-[1.1875rem] leading-[1.7] text-text-2 laptop:max-w-[min(520px,calc(100%-clamp(260px,29.17vw,420px)-var(--spacing-8)))]">
          {t('Description')}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 pt-1">
          <ButtonLink href={localizedHref(locale, '/projetos')}>
            {t('Projects')} <span aria-hidden="true">→</span>
          </ButtonLink>
          <Link className={cn(arrowLink, 'text-[0.8125rem]')} href={`/${locale}`} prefetch={false}>
            <span className={arrowLinkText}>{t('Home')}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
