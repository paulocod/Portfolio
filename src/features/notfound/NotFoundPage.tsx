import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import ButtonLink from '../../components/ui/ButtonLink'
import Wireframe from '../../components/wireframe/Wireframe'
import { pageDescription } from '../../lib/i18n/descriptions'
import { isLocale, routing } from '../../lib/i18n/routing'
import { pageTitle } from '../../lib/i18n/titles'
import './notfound.css'

type Props = {
  glitchClassName?: string
}

const NotFoundPage = ({ glitchClassName }: Props) => {
  const t = useTranslations('NotFound')
  const locale = useLocale()
  const alternate = locale === 'pt' ? 'en' : 'pt'
  const titleLocale = isLocale(locale) ? locale : routing.defaultLocale

  return (
    <section
      className={glitchClassName ? `notfound ${glitchClassName}` : 'notfound'}
      aria-labelledby="notfound-title"
    >
      <title>{pageTitle(titleLocale, { key: 'notFound' })}</title>
      <meta name="description" content={pageDescription(titleLocale, { key: 'notFound' })} />
      <meta name="robots" content="noindex" />
      <div className="notfound__dots" aria-hidden="true" />
      <div className="notfound__orbit" aria-hidden="true">
        <svg className="notfound__sun" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <circle cx="100" cy="100" r="96" />
        </svg>
        <div className="notfound__wireframe">
          <Wireframe />
        </div>
      </div>
      <div className="page-container notfound__inner">
        <p className="notfound__eyebrow">
          {t('Eyebrow')}
          <span className="notfound__eyebrow-alt">
            {t('EyebrowSeparator')}
            <span lang={alternate}>{t('EyebrowAlt')}</span>
          </span>
        </p>
        <p className="notfound__numeral" aria-hidden="true">
          {t('Numeral')}
        </p>
        <h1 id="notfound-title" className="notfound__title">
          {t('Heading')}
        </h1>
        <p className="notfound__lead">{t('Description')}</p>
        <div className="notfound__actions">
          <ButtonLink href={localizedHref(locale, '/projetos')}>
            {t('Projects')} <span aria-hidden="true">→</span>
          </ButtonLink>
          <Link className="notfound__home" href={`/${locale}`} prefetch={false}>
            <span className="notfound__home-text">{t('Home')}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
