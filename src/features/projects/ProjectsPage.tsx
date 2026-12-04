import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import ButtonLink from '../../components/ui/ButtonLink'
import FilterChip from '../../components/ui/FilterChip'
import ViewToggle from '../../components/ui/ViewToggle'
import { getProjects } from '../../lib/content/projects'
import { isLocale, routing } from '../../lib/i18n/routing'
import MagneticButton from '../../lib/motion/MagneticButton'
import {
  filterProjects,
  PROJECT_THEMES,
  type ProjectsQuery,
  pickFeatured,
} from '../../lib/projectsQuery/projectsQuery'
import ProjectCard from './ProjectCard'
import ProjectFeature from './ProjectFeature'
import ProjectRow from './ProjectRow'
import '../../lib/motion/list-swap.css'
import './projects.css'

const FILTERS_ID = 'projetos-filtros'

type Props = {
  query: ProjectsQuery
}

const ProjectsPage = ({ query }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const action = `${localizedHref(locale, '/projetos')}#${FILTERS_ID}`
  const visible = filterProjects(
    getProjects(isLocale(locale) ? locale : routing.defaultLocale),
    query.theme,
  )
  const isList = query.view === 'lista'
  const featured = isList ? undefined : pickFeatured(visible)
  const cards = visible.filter((project) => project !== featured)

  return (
    <>
      <section className="projects-hero" aria-labelledby="projects-title">
        <div className="projects-hero__dots" aria-hidden="true" />
        <div className="page-container projects-hero__inner">
          <p className="projects-hero__eyebrow">
            <span className="projects-hero__dot" aria-hidden="true" />
            {t('Eyebrow')} <span lang="ja">作品</span>
          </p>
          <h1 id="projects-title" className="projects-hero__title">
            {t('Title')}
          </h1>
        </div>
      </section>
      <section className="projects">
        <div id={FILTERS_ID} className="projects__band">
          <div className="page-container projects__bar">
            <form className="projects__filters" method="get" action={action}>
              {isList && <input type="hidden" name="vista" value="lista" />}
              <span className="projects__label" aria-hidden="true">
                {t('FilterLabel')}
              </span>
              <fieldset className="projects__chips" aria-label={t('FiltersLabel')}>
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
            <p className="projects__count">{t('Count', { count: visible.length })}</p>
            <form className="projects__view" method="get" action={action}>
              {query.theme && <input type="hidden" name="tema" value={query.theme} />}
              <span className="projects__label" aria-hidden="true">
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
        <div className="page-container projects__body">
          {!isList && (
            <div className="projects__grid-view">
              {featured && <ProjectFeature project={featured} />}
              {cards.length > 0 && (
                <ul className="projects__grid" aria-label={t('ListLabel')}>
                  {cards.map((project) => (
                    <ProjectCard key={project.slug} project={project} />
                  ))}
                </ul>
              )}
            </div>
          )}
          <ul
            className={isList ? 'projects__list' : 'projects__list projects__list--compact'}
            aria-label={t('ListLabel')}
          >
            {visible.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </ul>
        </div>
      </section>
      <section className="projects-cta" aria-labelledby="projects-cta-title">
        <div className="page-container projects-cta__inner">
          <h2 id="projects-cta-title" className="projects-cta__title">
            {t('CtaTitle')}
          </h2>
          <MagneticButton>
            <ButtonLink className="projects-cta__button" href={localizedHref(locale, '/contato')}>
              {t('CtaButton')} <span aria-hidden="true">→</span>
            </ButtonLink>
          </MagneticButton>
        </div>
      </section>
    </>
  )
}

export default ProjectsPage
