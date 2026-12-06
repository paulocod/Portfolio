import type { StaticImageData } from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import { dotGrid } from '@/components/ui/styles'
import AboutLayers from './AboutLayers'
import AboutNav from './AboutNav'
import AboutPhoto from './AboutPhoto'
import AboutStack from './AboutStack'
import { ABOUT_PHOTO } from './photo'
import { BLOCK, BLOCK_HEAD, BLOCK_TITLE, TITLE } from './styles'

type Entry = { title: string; text: string }

const NUMBER = 'font-mono font-bold text-accent-text'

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
      <section
        className="relative overflow-hidden border-b-bw border-solid border-divider bg-bg text-text"
        data-about-hero
        aria-labelledby="about-title"
      >
        <div className={`${dotGrid} hidden laptop:block`} aria-hidden="true" />
        <div className="page-container relative flex flex-col gap-4 py-6 laptop:grid laptop:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] laptop:items-center laptop:gap-x-6 laptop:py-7">
          <div className="flex flex-col gap-4">
            <p className="m-0 flex items-center gap-3 font-mono text-[0.75rem] tracking-label text-text-2 uppercase">
              <span
                className="hidden size-[12px] flex-none rounded-full bg-accent laptop:block"
                aria-hidden="true"
              />
              <span>
                {t('Eyebrow')} <span lang="ja">私</span>
              </span>
            </p>
            <h1
              id="about-title"
              className="m-0 font-display text-[min(clamp(4.5rem,calc(4.5rem+60*((100vw-390px)/1050)),8.25rem),21.5vw)] leading-[0.86] font-bold tracking-[-0.04em] wrap-anywhere uppercase [&>span]:block"
            >
              <span>{t('TitleA')}</span>{' '}
              <span className="text-transparent [-webkit-text-stroke:2px_var(--text)] laptop:[-webkit-text-stroke:3px_var(--text)]">
                {t('TitleB')}
              </span>
            </h1>
            <p className="m-0 max-w-[720px] font-display text-[1.375rem] leading-[1.3] font-medium tracking-[-0.02em] laptop:text-[1.875rem] laptop:leading-[1.25]">
              {t('Lead')} <span className="text-text-2">{t('LeadMore')}</span>
            </p>
          </div>
          <AboutLayers>
            <AboutPhoto photo={photo} alt={t('Photo.Alt')} placeholder={t('Photo.Placeholder')} />
          </AboutLayers>
        </div>
      </section>

      <div className="bg-bg text-text">
        <div className="page-container laptop:py-7 min-[1366px]:grid min-[1366px]:grid-cols-[200px_minmax(0,1fr)] min-[1366px]:items-start min-[1366px]:gap-x-6">
          <AboutNav items={navItems} label={t('NavLabel')} />
          <div className="laptop:flex laptop:flex-col laptop:gap-6 min-[1366px]:[&>section]:scroll-mt-4">
            <section id="o-que-eu-faco" className={BLOCK} aria-labelledby="areas-title">
              <div className={BLOCK_HEAD}>
                <h2 id="areas-title" className={BLOCK_TITLE}>
                  {t('Areas.Title')}
                </h2>
              </div>
              <ol className="m-0 list-none p-0">
                {areas.map((area, index) => (
                  <li
                    key={area.title}
                    className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-2 border-t-bw border-solid border-divider py-3 last:border-b-bw laptop:min-h-[72px] laptop:grid-cols-[56px_320px_minmax(0,1fr)] laptop:items-center laptop:gap-x-4 laptop:py-0"
                  >
                    <span className={NUMBER} aria-hidden="true">
                      {number(index)}
                    </span>
                    <h3 className={`${TITLE} leading-none laptop:text-[1.875rem]`}>{area.title}</h3>
                    <p className="col-span-full m-0 font-body text-[1rem] leading-[1.5] text-text-2 laptop:col-auto laptop:text-[0.9375rem] laptop:leading-[1.45]">
                      {area.text}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <AboutStack />

            <section id="filosofia" className={BLOCK} aria-labelledby="philosophy-title">
              <div className={BLOCK_HEAD}>
                <h2 id="philosophy-title" className={BLOCK_TITLE}>
                  {t('Philosophy.Title')}
                </h2>
              </div>
              <ol className="m-0 list-none p-0 laptop:grid laptop:grid-cols-[repeat(4,minmax(0,1fr))] laptop:border-t-bw laptop:border-solid laptop:border-divider">
                {rules.map((rule, index) => (
                  <li
                    key={rule.title}
                    className="flex flex-col gap-2 border-t-bw border-solid border-divider py-4 last:border-b-bw laptop:gap-3 laptop:border-t-0 laptop:border-r-bw laptop:p-4 laptop:first:pl-0 laptop:last:border-r-0 laptop:last:border-b-0 laptop:last:pr-0"
                  >
                    <span
                      className="font-display text-[2.75rem] leading-[0.9] font-bold tracking-[-0.04em] text-transparent [-webkit-text-stroke:2px_var(--accent-text)] laptop:text-[4rem]"
                      aria-hidden="true"
                    >
                      {number(index)}
                    </span>
                    <h3 className={`${TITLE} leading-[1.05]`}>{rule.title}</h3>
                    <p className="m-0 font-body text-[1rem] leading-[1.5] text-text-2 laptop:text-sm laptop:leading-[1.55]">
                      {rule.text}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="como-penso" className={BLOCK} aria-labelledby="method-title">
              <div className={BLOCK_HEAD}>
                <h2 id="method-title" className={BLOCK_TITLE}>
                  {t('Method.Title')}
                </h2>
              </div>
              <ol className="m-0 grid list-none gap-4 p-0 laptop:grid-cols-[repeat(4,minmax(0,1fr))]">
                {principles.map((principle, index) => (
                  <li
                    key={principle}
                    className="flex flex-col gap-1 border-bw border-solid border-divider bg-surface p-3 shadow-2"
                  >
                    <span className={`${NUMBER} text-[0.75rem]`} aria-hidden="true">
                      {number(index)}
                    </span>
                    <h3 className={`${TITLE} leading-[1.05]`}>{principle}</h3>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>

      <section
        className="border-t-bw border-solid border-divider bg-elevated text-text"
        aria-labelledby="cta-title"
      >
        <div className="page-container flex flex-col gap-4 py-6 laptop:flex-row laptop:items-center laptop:justify-between">
          <h2
            id="cta-title"
            className="m-0 font-display text-[2.75rem] leading-[0.95] font-bold tracking-[-0.04em] uppercase laptop:text-[3.25rem] laptop:leading-[0.92]"
          >
            {t('Cta.Title')}
          </h2>
          <div className="flex flex-col gap-3 laptop:flex-row">
            <ButtonLink
              className="box-border w-full laptop:w-auto"
              href={localizedHref(locale, '/projetos')}
            >
              {t('Cta.Projects')}
            </ButtonLink>
            <ButtonLink
              className="box-border w-full laptop:w-auto"
              variant="secondary"
              href={localizedHref(locale, '/contato')}
            >
              {t('Cta.Contact')}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

export default AboutPage
