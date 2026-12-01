import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import FilterChip from '../ui/FilterChip'
import ProjectCard from './ProjectCard'
import { filterProjects, PROJECT_THEMES, type ProjectsQuery } from './projectsQuery'
import './projects.css'

type Props = {
  query: ProjectsQuery
}

const ProjectsPage = ({ query }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const action = localizedHref(locale, '/projetos')
  const visible = filterProjects(query.theme)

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
        <div className="page-container">
          <div className="projects__bar">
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
            <p className="projects__count">
              {t('Count', {
                count: visible.length,
                padded: String(visible.length).padStart(2, '0'),
              })}
            </p>
          </div>
          <ul className="projects__grid" aria-label={t('ListLabel')}>
            {visible.map(({ project, position }) => (
              <ProjectCard key={project.slug} project={project} position={position} />
            ))}
          </ul>
        </div>
      </section>
      <section className="projects-cta" aria-labelledby="projects-cta-title">
        <div className="page-container projects-cta__inner">
          <h2 id="projects-cta-title" className="projects-cta__title">
            {t('CtaTitle')}
          </h2>
          <Link
            className="projects-cta__button"
            href={localizedHref(locale, '/contato')}
            prefetch={false}
          >
            {t('CtaButton')} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default ProjectsPage
