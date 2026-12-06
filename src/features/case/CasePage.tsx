import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import {
  getAdjacentProjects,
  getProject,
  PROJECT_SECTIONS,
  type ProjectVisual,
} from '@/lib/content/projects'
import { isLocale, routing } from '@/lib/i18n/routing'
import CaseNav from './CaseNav'

const FRAME =
  'grid place-items-center border-bw border-solid border-divider bg-[repeating-linear-gradient(135deg,var(--elevated)_0_10px,var(--surface)_10px_20px)] text-center'

const FIGURE_TEXT = 'font-mono tracking-label text-text-2 uppercase'

const PAGER_LINK = `flex min-w-0 flex-col gap-2 border-bw border-solid p-3 no-underline ${focusRing} laptop:min-h-[52px] laptop:flex-row laptop:items-center laptop:justify-center laptop:rounded-0 laptop:px-4 laptop:py-0 laptop:shadow-2 laptop:transition-transform laptop:duration-160 laptop:ease-out motion-off:transition-none laptop:motion-on:hover:-translate-1`

const PAGER_LABEL =
  'font-mono text-label tracking-label uppercase laptop:text-button laptop:font-bold laptop:tracking-button'

const number = (index: number) => String(index + 1).padStart(2, '0')

const CaseFigure = ({ visual }: { visual: ProjectVisual }) => {
  if (visual.kind === 'none') return null
  return (
    <figure className="m-0 flex flex-col gap-2">
      {visual.kind === 'diagram' ? (
        <div
          className={`${FRAME} h-[220px] p-2 laptop:h-[400px]`}
          role="img"
          aria-label={visual.alt}
        >
          <span className={`${FIGURE_TEXT} text-label`} aria-hidden="true">
            {visual.alt}
          </span>
        </div>
      ) : (
        <div className={`${FRAME} h-auto p-0`}>
          <Image
            className="block h-auto w-full"
            src={visual.src}
            width={visual.width}
            height={visual.height}
            alt={visual.alt}
            sizes="(min-width: 1024px) 1000px, 100vw"
          />
        </div>
      )}
      <figcaption className={`${FIGURE_TEXT} text-caption`}>{visual.caption}</figcaption>
    </figure>
  )
}

const CasePage = ({ slug }: { slug: string }) => {
  const t = useTranslations('Case')
  const current = useLocale()
  const locale = isLocale(current) ? current : routing.defaultLocale
  const project = getProject(locale, slug)
  const adjacent = getAdjacentProjects(locale, slug)
  if (!project || !adjacent) notFound()
  const { previous, next } = adjacent
  const navItems = PROJECT_SECTIONS.map((section) => ({
    id: section,
    label: t(`Sections.${section}`),
  }))
  const facts = [
    { key: 'Role', value: project.role },
    { key: 'Period', value: project.period },
    { key: 'Stack', value: project.stack.map((item) => item.name).join(' · ') },
    { key: 'Outcome', value: project.outcome },
  ] as const

  return (
    <div className="bg-bg font-body text-text">
      <div className="page-container flex flex-col gap-4 py-5 laptop:grid laptop:grid-cols-[240px_minmax(0,1fr)] laptop:items-start laptop:gap-6 laptop:py-7">
        <aside className="flex flex-col gap-4 laptop:sticky laptop:top-4 laptop:self-start">
          <Link
            className={`inline-flex min-h-[44px] items-center gap-1 self-start font-mono text-label tracking-label text-text-2 uppercase no-underline hover:text-text laptop:min-h-0 ${focusRing}`}
            href={localizedHref(locale, '/projetos')}
            prefetch={false}
          >
            <span aria-hidden="true">←</span> {t('Back')}
          </Link>
          <CaseNav items={navItems} title={t('NavTitle')} />
          <ul
            className="m-0 hidden list-none flex-wrap gap-2 p-0 laptop:flex"
            aria-label={t('TagsLabel')}
          >
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        </aside>
        <article className="flex min-w-0 flex-col gap-4 laptop:gap-5">
          <div className="flex flex-col gap-3">
            <h1 className="m-0 font-display text-h1 leading-[0.9] font-bold tracking-[-0.04em] wrap-anywhere uppercase laptop:text-[clamp(2.75rem,calc(2.75rem+52*((100vw-390px)/1050)),6rem)]">
              {project.title}
            </h1>
            <p className="m-0 max-w-[760px] text-[1.375rem] leading-[1.5] text-text-2">
              {project.summary}
            </p>
          </div>
          <dl className="m-0 grid grid-cols-[repeat(2,minmax(0,1fr))] border-bw border-solid border-divider bg-surface shadow-2 laptop:grid-cols-[repeat(4,minmax(0,1fr))]">
            {facts.map((fact) => (
              <div
                key={fact.key}
                className="flex flex-col gap-1 border-0 border-solid border-divider p-3 odd:border-r-bw nth-[-n+2]:border-b-bw laptop:px-4 laptop:py-3 laptop:nth-[-n+2]:border-b-0 laptop:not-last:border-r-bw"
              >
                <dt className="font-mono text-caption tracking-label text-text-2 uppercase">
                  {t(`Facts.${fact.key}`)}
                </dt>
                <dd className="m-0 font-display text-[0.9375rem] font-bold laptop:text-[1.375rem]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
          <CaseFigure visual={project.visual} />
          <div>
            {PROJECT_SECTIONS.map((section, index) => (
              <section
                key={section}
                id={section}
                className="flex scroll-mt-4 flex-col gap-3 border-t-bw border-solid border-divider py-4 laptop:py-5"
                aria-labelledby={`${section}-title`}
              >
                <h2
                  id={`${section}-title`}
                  className="m-0 flex items-baseline gap-3 font-display text-[1.875rem] leading-none font-bold tracking-[-0.04em] wrap-anywhere uppercase laptop:text-[2.25rem]"
                >
                  <span className="shrink-0 font-mono text-[1rem] tracking-[0] whitespace-nowrap text-accent-text">
                    {number(index)}
                  </span>{' '}
                  {t(`Sections.${section}`)}
                </h2>
                {project.sections[section].map((paragraph) => (
                  <p key={paragraph} className="m-0 max-w-[66ch] text-reading leading-[1.7]">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
          <nav
            className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 border-t-bw border-solid border-divider pt-4 laptop:flex laptop:items-center laptop:justify-between"
            aria-label={t('Pager.Label')}
          >
            <Link
              className={`${PAGER_LINK} border-divider bg-surface text-text laptop:border-border`}
              href={localizedHref(locale, `/projetos/${previous.slug}`)}
              prefetch={false}
            >
              <span className={`${PAGER_LABEL} text-text-2 laptop:text-text`}>
                <span aria-hidden="true">←</span>{' '}
                <span className="hidden laptop:inline">{t('Pager.Previous')}</span>
                <span className="laptop:hidden">{t('Pager.PreviousShort')}</span>
              </span>
              <span className="font-display text-[1.625rem] leading-[0.95] font-bold tracking-[-0.04em] break-words hyphens-auto laptop:visually-hidden">
                {previous.title}
              </span>
            </Link>
            <Link
              className={`${PAGER_LINK} border-divider bg-surface text-text laptop:border-accent laptop:bg-accent laptop:text-on-accent`}
              href={localizedHref(locale, `/projetos/${next.slug}`)}
              prefetch={false}
            >
              <span className={`${PAGER_LABEL} text-text-2 laptop:text-on-accent`}>
                <span className="hidden laptop:inline">{t('Pager.Next')}</span>
                <span className="laptop:hidden">{t('Pager.NextShort')}</span>{' '}
                <span aria-hidden="true">→</span>
              </span>
              <span className="font-display text-[1.625rem] leading-[0.95] font-bold tracking-[-0.04em] break-words hyphens-auto laptop:visually-hidden">
                {next.title}
              </span>
            </Link>
          </nav>
        </article>
      </div>
    </div>
  )
}

export default CasePage
