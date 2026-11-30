import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import { OPEN_SOURCE_URL } from '../projects/projects'
import CaseDiagram from './CaseDiagram'
import CaseNav from './CaseNav'
import CaseTitle from './CaseTitle'
import { adjacentCases, CASE_SLUGS, SECTIONS } from './caseData'
import Disclosure from './Disclosure'
import './case.css'

type Decision = { title: string; alternative: string }
type Result = { value: string; label: string }

const CasePage = ({ slug }: { slug: string }) => {
  const t = useTranslations('Case')
  const p = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const position = String(CASE_SLUGS.indexOf(slug) + 1).padStart(2, '0')
  const { previous, next } = adjacentCases(slug)
  const number = (index: number) => String(index + 1).padStart(2, '0')
  const heading = (index: number) => `${number(index)} — ${t(`${SECTIONS[index].key}.Label`)}`
  const navItems = SECTIONS.map((section, index) => ({
    id: section.id,
    label: `${number(index)} ${t(`${section.key}.Nav`)}`,
  }))
  const decisions = t.raw('Decisions.Items') as Decision[]
  const results = t.raw('Results.Items') as Result[]
  const bodies: Record<string, React.ReactNode> = {
    contexto: (
      <>
        <p className="case-context__title">{t('Context.Title')}</p>
        <p className="case-context__text">{t('Context.Text')}</p>
      </>
    ),
    arquitetura: <CaseDiagram />,
    stack: (
      <ul className="case-stack">
        {(t.raw('Stack.Items') as string[]).map((item) => (
          <li key={item} className="case-stack__item">
            {item}
          </li>
        ))}
        <li className="case-stack__item case-stack__item--other">{t('Stack.Other')}</li>
      </ul>
    ),
    decisoes: (
      <ul className="case-decisions">
        {decisions.map((decision, index) => (
          <li key={decision.title} className="case-decision">
            <span className="case-decision__id">D{index + 1}</span>
            <h3 className="case-decision__title">{decision.title}</h3>
            <p className="case-decision__text">
              <b>{t('Decisions.Alternative')}</b> {decision.alternative}
              <br />
              <b>{t('Decisions.Reason')}</b> {t('Decisions.ReasonText')}
            </p>
          </li>
        ))}
      </ul>
    ),
    'trade-offs': (
      <div className="case-tradeoffs">
        <dl className="case-tradeoff case-tradeoff--gained">
          <dt>{t('Tradeoffs.Gained')}</dt>
          <dd>
            <ul>
              {(t.raw('Tradeoffs.GainedItems') as string[]).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </dl>
        <dl className="case-tradeoff case-tradeoff--lost">
          <dt>{t('Tradeoffs.Lost')}</dt>
          <dd>
            <ul>
              {(t.raw('Tradeoffs.LostItems') as string[]).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </dl>
      </div>
    ),
    desafios: (
      <ol className="case-challenges">
        {(t.raw('Challenges.Items') as string[]).map((item, index) => (
          <li key={item}>
            <b>{number(index)}</b> {item}
          </li>
        ))}
      </ol>
    ),
    resultados: (
      <ul className="case-results">
        {results.map((result) => (
          <li key={result.label} className="case-result">
            <span className="case-result__value">{result.value}</span>
            <span className="case-result__label">{result.label}</span>
          </li>
        ))}
      </ul>
    ),
    links: (
      <div className="case-links">
        <a
          className="case-link case-link--demo"
          href={OPEN_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('Links.Demo')} <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> {layout('NewTab')}</span>
        </a>
        <a
          className="case-link case-link--code"
          href={OPEN_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('Links.Code')} <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> {layout('NewTab')}</span>
        </a>
      </div>
    ),
  }
  const metaKeys = ['Role', 'Period', 'Stack', 'Links'] as const

  return (
    <article>
      <section className="case-hero" aria-labelledby="case-title">
        <div className="case-hero__dots" aria-hidden="true" />
        <div className="page-container case-hero__inner">
          <div className="case-hero__top">
            <Link
              className="case-hero__back"
              href={localizedHref(locale, '/projetos')}
              prefetch={false}
            >
              <span aria-hidden="true">←</span> {t('Back')}
            </Link>
            <span className="case-hero__code">
              [{position}] · {t('Code')}
            </span>
          </div>
          <CaseTitle title={p(`Items.${slug}.title`)} />
          <dl className="case-meta">
            {metaKeys.map((key) => (
              <div key={key}>
                <dt>{t(`Meta.${key}`)}</dt>
                <dd>{t(`MetaValues.${key}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="case-shell">
        <div className="page-container case-body">
          <CaseNav items={navItems} title={t('NavTitle')} />
          <div className="case-content">
            {SECTIONS.map((section, index) =>
              section.collapsible ? (
                <Disclosure key={section.id} id={section.id} heading={heading(index)}>
                  {bodies[section.id]}
                </Disclosure>
              ) : (
                <section
                  key={section.id}
                  id={section.id}
                  className="case-block"
                  aria-labelledby={`${section.id}-title`}
                >
                  <h2 id={`${section.id}-title`} className="case-block__heading">
                    <span className="case-block__toggle case-block__toggle--static">
                      {heading(index)}
                    </span>
                  </h2>
                  <div className="case-block__panel">{bodies[section.id]}</div>
                </section>
              ),
            )}
          </div>
        </div>
      </div>
      <nav className="case-pager" aria-label={t('PagerLabel')}>
        <div className="page-container case-pager__inner">
          <Link
            className="case-pager__link"
            href={localizedHref(locale, `/projetos/${previous}`)}
            prefetch={false}
          >
            <span className="case-pager__label">← {t('Prev')}</span>
            <span className="case-pager__name">{p(`Items.${previous}.title`)}</span>
          </Link>
          <Link
            className="case-pager__link case-pager__link--next"
            href={localizedHref(locale, `/projetos/${next}`)}
            prefetch={false}
          >
            <span className="case-pager__label">{t('Next')} →</span>
            <span className="case-pager__name">{p(`Items.${next}.title`)}</span>
          </Link>
        </div>
      </nav>
    </article>
  )
}

export default CasePage
