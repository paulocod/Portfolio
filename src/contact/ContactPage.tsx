import { useTranslations } from 'next-intl'
import { getResumePath } from '../utils/helpers'
import { channels, displayFor, otherNetworks } from './channels'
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
            {channels.map((channel) => (
              <li key={channel.key} className="contact-row">
                <a
                  className="contact-row__link"
                  href={channel.href}
                  {...(channel.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="contact-row__label">
                    {t(
                      channel.key === 'email'
                        ? 'Email'
                        : channel.key === 'linkedin'
                          ? 'Linkedin'
                          : 'Github',
                    )}
                  </span>
                  <span className="contact-row__value">{displayFor(channel.href)}</span>
                  <ArrowUpRight />
                  {channel.newTab ? newTab : null}
                </a>
              </li>
            ))}
            <li className="contact-row contact-row--multi">
              <span className="contact-row__label">{t('Others')}</span>
              <span className="contact-row__chips">
                {otherNetworks.map((network) => (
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
            <li className="contact-row contact-row--multi">
              <span className="contact-row__label">{t('Resume')}</span>
              <span className="contact-row__chips">
                {(['pt', 'en'] as const).map((language) => (
                  <a
                    key={language}
                    className="contact-row__download"
                    lang={language}
                    href={`/files/${getResumePath(language)}`}
                    download
                  >
                    {t(language === 'pt' ? 'ResumePt' : 'ResumeEn')}{' '}
                    <span aria-hidden="true">↓</span>
                  </a>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default ContactPage
