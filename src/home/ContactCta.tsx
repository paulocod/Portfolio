import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { contactLinks } from '../data/contactLinks'
import { localizedHref } from '../layout/nav'

const ContactCta = () => {
  const t = useTranslations('Home')
  const locale = useLocale()
  const email = contactLinks.email.replace('mailto:', '')

  return (
    <section className="contact-cta" aria-labelledby="contact-title">
      <div className="page-container contact-cta__inner">
        <div className="contact-cta__copy">
          <p className="contact-cta__eyebrow">
            {t('ContactEyebrow')} <span lang="ja">連絡</span>
          </p>
          <h2 id="contact-title" className="contact-cta__title">
            <span>{t('ContactTitleA')}</span> <span>{t('ContactTitleB')}</span>
          </h2>
        </div>
        <div className="contact-cta__action">
          <svg
            className="contact-cta__sun"
            viewBox="0 0 200 200"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="100" cy="100" r="96" />
          </svg>
          <Link
            className="contact-cta__button"
            href={localizedHref(locale, '/contato')}
            prefetch={false}
          >
            {t('ContactCta')} <span aria-hidden="true">→</span>
          </Link>
          <p className="contact-cta__note">
            {email} · {t('ContactNote')}
          </p>
        </div>
      </div>
    </section>
  )
}

export default ContactCta
