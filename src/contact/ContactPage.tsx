import { useTranslations } from 'next-intl'
import { getResumePath } from '../utils/helpers'
import CopyEmail from './CopyEmail'
import { channels, displayFor, otherNetworks, withData } from './channels'
import './contact.css'

const ArrowUpRight = () => (
  <svg
    className="contact-row__icon"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="square"
  >
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
)

const ContactPage = () => {
  const t = useTranslations('Contact')
  const layout = useTranslations('Layout')
  const newTab = <span className="visually-hidden"> {layout('NewTab')}</span>
  const rows = withData(channels)
  const networks = withData(otherNetworks)
  const email = rows.find((channel) => channel.key === 'email')

  return (
    <section className="contact-hero" aria-labelledby="contact-title">
      <div className="contact-hero__dots" aria-hidden="true" />
      <svg className="contact-hero__sun" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <circle cx="100" cy="100" r="96" />
      </svg>
      <div className="page-container contact-hero__inner">
        <div className="contact-hero__copy">
          <p className="contact-hero__eyebrow">
            {t('Eyebrow')} <span lang="ja">連絡</span>
          </p>
          <h1 id="contact-title" className="contact-hero__title">
            <span>{t('TitleA')}</span> <span className="contact-hero__outline">{t('TitleB')}</span>
          </h1>
          <p className="contact-hero__lead">{t('Lead')}</p>
        </div>
        <div className="contact-hero__channels">
          <ul className="contact-list" aria-label={t('ListLabel')}>
            {rows.map((channel) => (
              <li key={channel.key} className="contact-row">
                <a
                  className="contact-row__link"
                  href={channel.href}
                  {...(channel.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="contact-row__label">{t(channel.label)}</span>
                  <span className="contact-row__value">{displayFor(channel.href)}</span>
                  <ArrowUpRight />
                  {channel.newTab ? newTab : null}
                </a>
              </li>
            ))}
            {networks.length > 0 ? (
              <li className="contact-row contact-row--multi">
                <span className="contact-row__label">{t('Others')}</span>
                <span className="contact-row__chips">
                  {networks.map((network) => (
                    <a
                      key={network.name}
                      className="contact-row__chip"
                      href={network.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {network.name} <span aria-hidden="true">↗</span>
                      {newTab}
                    </a>
                  ))}
                </span>
              </li>
            ) : null}
            <li className="contact-row contact-row--multi">
              <span className="contact-row__label">{t('Resume')}</span>
              <span className="contact-row__chips">
                {(['pt', 'en'] as const).map((language) => (
                  <a
                    key={language}
                    className="contact-row__download"
                    hrefLang={language}
                    {...(language === 'en' ? { lang: 'en' } : {})}
                    href={`/files/${getResumePath(language)}`}
                    download
                  >
                    <span className="visually-hidden">{t('Resume')}: </span>
                    {t(language === 'pt' ? 'ResumePt' : 'ResumeEn')}{' '}
                    <span aria-hidden="true">↓</span>
                  </a>
                ))}
              </span>
            </li>
          </ul>
        </div>
        <div className="contact-card">
          <div className="contact-card__head">
            <h2 id="contact-card-title" className="contact-card__title">
              {t('CardTitle')}
            </h2>
            <span className="contact-card__tag">{t('CardTag')}</span>
          </div>
          {email ? (
            <p className="contact-card__field">
              <span className="contact-card__label">{t('Email')}</span>
              <a className="contact-card__email" href={email.href}>
                <span id="contact-card-email">{displayFor(email.href)}</span>
              </a>
            </p>
          ) : null}
          <div className="contact-card__actions">
            {email ? (
              <CopyEmail
                email={displayFor(email.href)}
                targetId="contact-card-email"
                labels={{
                  copy: t('Copy'),
                  copied: t('Copied'),
                  failed: t('CopyFailed'),
                  copiedAnnounce: t('CopiedAnnounce'),
                  failedAnnounce: t('CopyFailedAnnounce'),
                }}
              />
            ) : null}
            <p className="contact-card__reply">{t('Reply')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactPage
