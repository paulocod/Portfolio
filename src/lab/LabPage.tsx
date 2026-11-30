import { useTranslations } from 'next-intl'
import { ArticlesBlock, FrontsBlock } from './blocks'
import { articles, fronts } from './content'
import './lab.css'

const LabPage = () => {
  const t = useTranslations('Lab')
  const layout = useTranslations('Layout')
  const outline = t.raw('Featured.Outline') as string[]
  const featuredTags = t.raw('Featured.Tags') as ('arquitetura' | 'ia')[]

  return (
    <>
      <section className="lab-hero" aria-labelledby="lab-title">
        <div className="lab-hero__dots" aria-hidden="true" />
        <div className="page-container lab-hero__inner">
          <p className="lab-hero__eyebrow">
            {t('Eyebrow')} <span lang="ja">実験</span>
          </p>
          <h1 id="lab-title" className="lab-hero__title">
            <span>{t('TitleA')}</span>{' '}
            <span className="lab-hero__slash" aria-hidden="true">
              /
            </span>{' '}
            <span className="lab-hero__outline">{t('TitleB')}</span>
          </h1>
        </div>
      </section>

      {articles.length > 0 ? (
        <section className="lab-section lab-featured-section" aria-label={t('Featured.Label')}>
          <div className="page-container">
            <a
              className="lab-featured"
              href={articles[0].href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="lab-featured__main">
                <span className="lab-featured__meta">
                  {t('Featured.Label')} · {t('Featured.Meta')}
                </span>
                <span className="lab-featured__title">{t('Featured.Title')}</span>
                <span className="lab-featured__summary">{t('Featured.Summary')}</span>
                <span className="lab-featured__tags">
                  {featuredTags.map((tag) => (
                    <span key={tag} className="lab-featured__tag">
                      #{t(`Articles.Tags.${tag === 'ia' ? 'ia' : 'arquitetura'}`)}
                    </span>
                  ))}
                </span>
              </div>
              <div className="lab-featured__aside">
                <ol className="lab-featured__outline" aria-hidden="true">
                  {outline.map((item) => (
                    <li key={item}>{`## ${item}`}</li>
                  ))}
                </ol>
                <span className="lab-featured__cta">
                  {t('Featured.Cta')} <span aria-hidden="true">→</span>
                  <span className="visually-hidden"> {layout('NewTab')}</span>
                </span>
              </div>
            </a>
          </div>
        </section>
      ) : null}

      <ArticlesBlock articles={articles} />
      <FrontsBlock fronts={fronts} />
    </>
  )
}

export default LabPage
