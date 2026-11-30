import { useTranslations } from 'next-intl'
import { footerLinks } from '../layout/footerLinks'
import type { Article, Front } from './content'

const NewTab = () => {
  const layout = useTranslations('Layout')
  return <span className="visually-hidden"> {layout('NewTab')}</span>
}

export const ArticlesBlock = ({ articles }: { articles: readonly Article[] }) => {
  const t = useTranslations('Lab')
  const hasArticles = articles.length > 0

  return (
    <section className="lab-section lab-articles" aria-labelledby="articles-title">
      <div className="page-container lab-articles__inner">
        <div className="lab-articles__main">
          <div className="lab-articles__head">
            <h2 id="articles-title" className="lab-section__label">
              {t('Articles.Label')}
            </h2>
            {hasArticles ? (
              <a
                className="lab-articles__all"
                href={articles[0].href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="lab-articles__all-text">
                  {t('Articles.All')} <span aria-hidden="true">→</span>
                </span>
                <NewTab />
              </a>
            ) : null}
          </div>
          {hasArticles ? (
            <ul className="lab-articles__list" aria-label={t('Articles.ListLabel')}>
              {articles.map((article) => (
                <li key={article.tag} className="lab-article">
                  <a
                    className="lab-article__link"
                    href={article.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="lab-article__date">{t('Articles.Item.date')}</span>
                    <span className="lab-article__title">{t('Articles.Item.title')}</span>
                    <span className="lab-article__tag">#{t(`Articles.Tags.${article.tag}`)}</span>
                    <NewTab />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="lab-empty" role="status">
                {t('Articles.Empty')}
              </p>
              <a
                className="lab-empty__action"
                href={footerLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('Articles.EmptyAction')} <span aria-hidden="true">↗</span>
                <NewTab />
              </a>
            </>
          )}
        </div>
        <aside className="lab-aside" aria-label={t('Aside.SubjectsLabel')}>
          <h2 className="lab-section__label">{t('Aside.SubjectsLabel')}</h2>
          <ul className="lab-aside__subjects">
            <li className="lab-aside__subject lab-aside__subject--all">{t('Aside.SubjectAll')}</li>
            {(['arquitetura', 'infra', 'ia', 'carreira'] as const).map((tag) => (
              <li key={tag} className="lab-aside__subject">
                {t(`Articles.Tags.${tag}`)}
              </li>
            ))}
          </ul>
          <div className="lab-aside__feed">
            <p>{t('Aside.Feed')}</p>
            <ul className="lab-aside__feed-tags">
              {(t.raw('Aside.FeedTags') as string[]).map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}

export const FrontsBlock = ({ fronts }: { fronts: readonly Front[] }) => {
  const t = useTranslations('Lab')
  const hasFronts = fronts.length > 0

  return (
    <section className="lab-section lab-fronts" aria-labelledby="fronts-title">
      <div className="page-container">
        <div className="lab-fronts__head">
          <h2 id="fronts-title" className="lab-section__label">
            {t('Fronts.Label')}
          </h2>
          <p className="lab-fronts__count">{t('Fronts.Count', { count: fronts.length })}</p>
        </div>
        {hasFronts ? (
          <ul className="lab-fronts__grid" aria-label={t('Fronts.ListLabel')}>
            {fronts.map((front, index) => (
              <li key={front.id}>
                <a
                  className="lab-front"
                  href={front.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="lab-front__number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="lab-front__title">{t(`Fronts.Cards.${front.id}.title`)}</span>
                  <span className="lab-front__text">{t(`Fronts.Cards.${front.id}.text`)}</span>
                  <span className="lab-front__cta">
                    {t('Fronts.Items')} <span aria-hidden="true">→</span>
                  </span>
                  <NewTab />
                </a>
              </li>
            ))}
            <li>
              <div className="lab-front lab-front--placeholder">
                <span className="lab-front__number">
                  {String(fronts.length + 1).padStart(2, '0')}
                </span>
                <span className="lab-front__title">{t('Fronts.Placeholder.title')}</span>
                <span className="lab-front__text">{t('Fronts.Placeholder.text')}</span>
              </div>
            </li>
          </ul>
        ) : (
          <p className="lab-empty" role="status">
            {t('Fronts.Empty')}
          </p>
        )}
      </div>
    </section>
  )
}
