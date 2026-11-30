import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import ProjectCard from './ProjectCard'
import { projects } from './projects'
import './projects.css'

const ProjectsPage = () => {
  const t = useTranslations('Projects')
  const locale = useLocale()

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
          <p className="projects__count">
            {t('Count', {
              count: projects.length,
              padded: String(projects.length).padStart(2, '0'),
            })}
          </p>
          <ul className="projects__grid" aria-label={t('ListLabel')}>
            {projects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} position={index + 1} />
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
