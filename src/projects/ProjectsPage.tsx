import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import ButtonLink from '../ui/ButtonLink'
import FilterChip from '../ui/FilterChip'
import ViewToggle from '../ui/ViewToggle'
import ProjectCard from './ProjectCard'
import { filterProjects, PROJECT_THEMES, type ProjectsQuery } from './projectsQuery'
import './projects.css'

const FILTERS_ID = 'projetos-filtros'

type Props = {
  query: ProjectsQuery
}

const ProjectsPage = ({ query }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const action = `${localizedHref(locale, '/projetos')}#${FILTERS_ID}`
  const visible = filterProjects(query.theme)
  const isList = query.view === 'lista'
  const featured = isList ? undefined : visible.find(({ project }) => project.kind === 'case')

  return (
    <>
      <section className="projects-hero" aria-labelledby="projects-title">
        <div className="projects-hero__dots" aria-hidden="true" />
        <div className="page-container projects-hero__inner">
          <p className="projects-hero__eyebrow">
            {t('Eyebrow')} <span lang="ja">作品</span>
          </p>
          <h1 id="projects-title" className="projects-hero__title">
            {t('Title')}
          </h1>
          <p className="projects-hero__lead">{t('Lead')}</p>
        </div>
      </section>
      <section className="projects">
        <div id={FILTERS_ID} className="projects__band">
          <div className="page-container projects__bar">
            <form className="projects__filters" method="get" action={action}>
              {query.view === 'lista' && <input type="hidden" name="vista" value="lista" />}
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
            <div className="projects__meta">
              <p className="projects__count">
                {t('Count', {
                  count: visible.length,
                  padded: String(visible.length).padStart(2, '0'),
                })}
              </p>
              <form className="projects__view" method="get" action={action}>
                {query.theme && <input type="hidden" name="tema" value={query.theme} />}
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
        </div>
        <div className="page-container projects__body">
          <ul className={isList ? 'projects__list' : 'projects__grid'} aria-label={t('ListLabel')}>
            {visible.map(({ project, position }) => (
              <ProjectCard
                key={project.slug}
                project={project}
                position={position}
                variant={isList ? 'row' : project === featured?.project ? 'featured' : 'card'}
              />
            ))}
          </ul>
        </div>
      </section>
      <section className="projects-cta" aria-labelledby="projects-cta-title">
        <div className="page-container projects-cta__inner">
          <h2 id="projects-cta-title" className="projects-cta__title">
            {t('CtaTitle')}
          </h2>
          <ButtonLink className="projects-cta__button" href={localizedHref(locale, '/contato')}>
            {t('CtaButton')} <span aria-hidden="true">→</span>
          </ButtonLink>
        </div>
      </section>
    </>
  )
}

export default ProjectsPage
