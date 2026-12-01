import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { isLocale, routing } from '../i18n/routing'
import { pageTitle } from '../i18n/titles'
import { localizedHref } from '../layout/nav'
import Wireframe from '../projects/Wireframe'
import './notfound.css'

type Props = {
  numeralClassName?: string
}

const NotFoundPage = ({ numeralClassName }: Props) => {
  const t = useTranslations('NotFound')
  const locale = useLocale()
  const alternate = locale === 'pt' ? 'en' : 'pt'
  const titleLocale = isLocale(locale) ? locale : routing.defaultLocale

  return (
    <section className="notfound" aria-labelledby="notfound-title">
      <title>{pageTitle(titleLocale, { key: 'notFound' })}</title>
      <div className="notfound__dots" aria-hidden="true" />
      <svg className="notfound__sun" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <circle cx="100" cy="100" r="96" />
      </svg>
      <div className="notfound__wireframe" aria-hidden="true">
        <Wireframe />
      </div>
      <div className="page-container notfound__inner">
        <p className="notfound__eyebrow">
          {t('Eyebrow')} <span lang={alternate}>{t('EyebrowAlt')}</span>
        </p>
        <p
          className={
            numeralClassName ? `notfound__numeral ${numeralClassName}` : 'notfound__numeral'
          }
          aria-hidden="true"
        >
          {t('Numeral')}
        </p>
        <h1 id="notfound-title" className="notfound__title">
          {t('Heading')}
        </h1>
        <p className="notfound__lead">{t('Description')}</p>
        <div className="notfound__actions">
          <Link
            className="notfound__button notfound__button--primary"
            href={`/${locale}`}
            prefetch={false}
          >
            {t('Home')} <span aria-hidden="true">→</span>
          </Link>
          <Link
            className="notfound__button notfound__button--secondary"
            href={localizedHref(locale, '/projetos')}
            prefetch={false}
          >
            {t('Projects')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
