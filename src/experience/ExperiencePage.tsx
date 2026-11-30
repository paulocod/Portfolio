import { useLocale, useTranslations } from 'next-intl'
import { getResumePath } from '../utils/helpers'
import './experience.css'

type Metric = { value: string; label: string }

type Job = {
  current: boolean
  year: string
  period: string
  company: string
  role: string
  responsibilities: string[]
  contribution: string
  results: Metric[]
  tech: string[]
}

const ExperiencePage = () => {
  const t = useTranslations('Experience')
  const locale = useLocale()
  const jobs = t.raw('Jobs') as Job[]

  return (
    <>
      <section className="experience-hero" aria-labelledby="experience-title">
        <div className="experience-hero__dots" aria-hidden="true" />
        <div className="page-container experience-hero__inner">
          <p className="experience-hero__eyebrow">
            {t('Eyebrow')} <span lang="ja">経歴</span>
          </p>
          <div className="experience-hero__row">
            <h1 id="experience-title" className="experience-hero__title">
              {t('Title')}
            </h1>
            <div className="experience-hero__actions">
              {(['pt', 'en'] as const).map((language) => (
                <a
                  key={language}
                  className={`experience-hero__button experience-hero__button--${language === 'pt' ? 'primary' : 'secondary'}`}
                  hrefLang={language}
                  {...(language === 'en' && locale === 'pt' ? { lang: 'en' } : {})}
                  href={`/files/${getResumePath(language)}`}
                  download
                >
                  {t(language === 'pt' ? 'ResumePt' : 'ResumeEn')} <span aria-hidden="true">↓</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
      <ol className="experience-list" aria-label={t('ListLabel')}>
        {jobs.map((job, index) => (
          <li
            key={`${job.company}-${job.role}`}
            className={job.current ? 'experience-job experience-job--current' : 'experience-job'}
          >
            <article
              className="page-container experience-job__grid"
              aria-labelledby={`job-${index}-company`}
            >
              <div className="experience-job__head">
                <p className="experience-job__year" aria-hidden="true">
                  {job.year}
                </p>
                <p className="experience-job__period">{job.period}</p>
                <h2 className="experience-job__company" id={`job-${index}-company`}>
                  {job.company}
                </h2>
                <p className="experience-job__role">{job.role}</p>
              </div>
              <div className="experience-job__body">
                <div>
                  <h3 className="experience-job__label">{t('Responsibilities')}</h3>
                  <ul className="experience-job__list">
                    {job.responsibilities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="experience-job__contribution">
                  <h3 className="experience-job__label">{t('Contributions')}</h3>
                  <p>{job.contribution}</p>
                </div>
              </div>
              <div className="experience-job__card">
                <h3 className="experience-job__label">{t('Results')}</h3>
                <ul className="experience-job__metrics">
                  {job.results.map((metric) => (
                    <li key={metric.value + metric.label} className="experience-job__metric">
                      <span className="experience-job__metric-value">{metric.value}</span>
                      <span className="experience-job__metric-label">{metric.label}</span>
                    </li>
                  ))}
                </ul>
                <ul className="experience-job__tags">
                  {job.tech.map((tag) => (
                    <li key={tag} className="experience-job__tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </>
  )
}

export default ExperiencePage
