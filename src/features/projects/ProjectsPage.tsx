import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import Eyebrow from '@/components/ui/Eyebrow'
import FilterChip from '@/components/ui/FilterChip'
import MagneticButton from '@/components/ui/MagneticButton'
import PageHero from '@/components/ui/PageHero'
import ViewToggle from '@/components/ui/ViewToggle'
import type { ProjectStats } from '@/lib/content/githubStats'
import { getProjects } from '@/lib/content/projects'
import {
  filterProjects,
  PROJECT_THEMES,
  type ProjectsQuery,
  pickFeatured,
} from '@/lib/content/projectsQuery'
import { isLocale, routing } from '@/lib/i18n/routing'
import BreadcrumbJsonLd from '@/lib/seo/BreadcrumbJsonLd'
import ProjectCard from './ProjectCard'
import ProjectFeature from './ProjectFeature'
import ProjectRow from './ProjectRow'

const MAGNETIC = 'block tablet:inline-block'

const LABEL = 'hidden font-mono text-label tracking-label text-text-2 uppercase tablet:inline'

const FILTERS_ID = 'projetos-filtros'

type Props = {
  query: ProjectsQuery
  stats?: ProjectStats
}

const ProjectsPage = ({ query, stats }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const action = `${localizedHref(locale, '/projetos')}#${FILTERS_ID}`
  const visible = filterProjects(
    getProjects(isLocale(locale) ? locale : routing.defaultLocale),
    query.theme,
  )
  const isList = query.view === 'lista'
  const statsOf = (repository?: string) => (repository ? stats?.[repository] : undefined)
  const featured = isList ? undefined : pickFeatured(visible)
  const cards = visible.filter((project) => project !== featured)

  return (
    <>
      <BreadcrumbJsonLd page="projects" />
      <PageHero
        labelledBy="projects-title"
        dots="always"
        className="flex flex-col gap-4 py-5 tablet:gap-3 tablet:py-6"
      >
        <Eyebrow from="tablet">
          {t('Eyebrow')} <span lang="ja">作品</span>
        </Eyebrow>
        <h1
          id="projects-title"
          className="m-0 font-display text-display-l leading-display-xl font-bold tracking-display-l uppercase"
        >
          {t('Title')}
        </h1>
      </PageHero>
      <section className="bg-bg text-text">
        <div
          id={FILTERS_ID}
          className="pt-5 tablet:border-b-bw tablet:border-solid tablet:border-divider tablet:py-3"
        >
          <div className="page-container flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
            <form className="flex min-w-0 items-center tablet:gap-3" method="get" action={action}>
              {isList && <input type="hidden" name="vista" value="lista" />}
              <span className={LABEL} aria-hidden="true">
                {t('FilterLabel')}
              </span>
              <fieldset
                className="-m-2 flex min-w-0 flex-nowrap gap-2 overflow-x-auto border-0 p-2 tablet:flex-wrap tablet:overflow-x-visible [&>*]:flex-none"
                aria-label={t('FiltersLabel')}
              >
                <FilterChip type="submit" pressed={query.theme === null}>
                  {t('Themes.all')}
                </FilterChip>
                {PROJECT_THEMES.map((theme) => (
                  <FilterChip
                    key={theme}
                    type="submit"
                    name="tema"
                    value={theme}
                    pressed={query.theme === theme}
                  >
                    {t(`Themes.${theme}`)}
                  </FilterChip>
                ))}
              </fieldset>
            </form>
            <p className="m-0 font-mono text-label tracking-label text-text-2 uppercase tablet:hidden">
              {t('Count', { count: visible.length })}
            </p>
            <form
              className="hidden tablet:flex tablet:items-center tablet:gap-3"
              method="get"
              action={action}
            >
              {query.theme && <input type="hidden" name="tema" value={query.theme} />}
              <span className={LABEL} aria-hidden="true">
                {t('ViewLabel')}
              </span>
              <ViewToggle
                value={isList ? 'list' : 'grid'}
                name="vista"
                values={{ grid: 'grade', list: 'lista' }}
                label={t('ViewLabel')}
                gridLabel={t('ViewGrid')}
                listLabel={t('ViewList')}
              />
            </form>
          </div>
        </div>
        <div className="page-container pt-4 pb-5 tablet:py-6 [#projetos-filtros:target+&]:motion-on:animate-list-swap-in">
          {!isList && (
            <div className="hidden tablet:flex tablet:flex-col tablet:gap-5">
              {featured && (
                <ProjectFeature project={featured} stats={statsOf(featured.repository)} />
              )}
              {cards.length > 0 && (
                <ul
                  className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-4 p-0 tablet:grid-cols-[repeat(2,minmax(0,1fr))]"
                  data-projects-grid
                  aria-label={t('ListLabel')}
                >
                  {cards.map((project) => (
                    <ProjectCard
                      key={project.slug}
                      project={project}
                      stats={statsOf(project.repository)}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
          <ul
            className={`m-0 list-none border-b-bw border-solid border-divider p-0 ${isList ? '' : 'tablet:hidden'}`}
            data-projects-list={isList ? 'list' : 'compact'}
            aria-label={t('ListLabel')}
          >
            {visible.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </ul>
        </div>
      </section>
      <section
        className="border-t-bw border-solid border-divider bg-elevated text-text"
        aria-labelledby="projects-cta-title"
      >
        <div
          className={`page-container flex flex-col gap-4 py-5 tablet:flex-row tablet:items-start tablet:justify-between tablet:py-6`}
        >
          <h2
            id="projects-cta-title"
            className="m-0 font-display text-h1 leading-h1 font-bold tracking-display-l uppercase tablet:max-w-[9em]"
          >
            {t('CtaTitle')}
          </h2>
          <MagneticButton className={MAGNETIC} innerClassName={MAGNETIC}>
            <ButtonLink className="w-full tablet:w-auto" href={localizedHref(locale, '/contato')}>
              {t('CtaButton')} <span aria-hidden="true">→</span>
            </ButtonLink>
          </MagneticButton>
        </div>
      </section>
    </>
  )
}

export default ProjectsPage
