import { useTranslations } from 'next-intl'
import CopyEmail from '../../components/copy-email/CopyEmail'
import { buttonClassName } from '../../components/ui/Button'
import { channels, displayFor, withData } from '../../lib/content/channels'
import './home-contact.css'

const EMAIL_ID = 'home-contact-email'

const ContactCta = () => {
  const t = useTranslations('Home')
  const contact = useTranslations('Contact')
  const layout = useTranslations('Layout')
  const rows = withData(channels)
  const email = rows.find((channel) => channel.key === 'email')
  const links = rows.flatMap((channel) => (channel.key === 'email' ? [] : [channel]))

  return (
    <section className="contact-cta" aria-labelledby="contact-title">
      <div className="contact-cta__dots" aria-hidden="true" />
      <div className="page-container contact-cta__inner">
        <p className="contact-cta__eyebrow">
          {t('ContactEyebrow')} · <span lang="ja">連絡</span>
        </p>
        <h2 id="contact-title" className="contact-cta__title">
          <span>{t('ContactTitleA')}</span> <span>{t('ContactTitleB')}</span>
        </h2>
        {email ? (
          <a className="contact-cta__email" href={email.href}>
            <span id={EMAIL_ID}>{displayFor(email.href)}</span>
          </a>
        ) : null}
        <div className="contact-cta__actions">
          {email ? (
            <CopyEmail
              email={displayFor(email.href)}
              targetId={EMAIL_ID}
              labels={{
                copy: contact('Copy'),
                copied: contact('Copied'),
                failed: contact('CopyFailed'),
                copiedAnnounce: contact('CopiedAnnounce'),
                failedAnnounce: contact('CopyFailedAnnounce'),
              }}
            />
          ) : null}
          {links.map((channel) => (
            <a
              key={channel.key}
              className={`${buttonClassName('secondary')} contact-cta__link`}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {contact(channel.label)}
              <span className="visually-hidden"> {layout('NewTab')}</span>
            </a>
          ))}
        </div>
        <p className="contact-cta__status">
          <span className="contact-cta__dot" aria-hidden="true" />
          {t('ContactNote')}
        </p>
      </div>
    </section>
  )
}

export default ContactCta
