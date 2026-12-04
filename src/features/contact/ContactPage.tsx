import { useTranslations } from 'next-intl'
import CopyEmail from '../../components/copy-email/CopyEmail'
import { buttonClassName } from '../../components/ui/Button'
import { channels, displayFor, withData } from '../../lib/content/channels'
import './contact.css'

const breakAfterAt = (address: string) => {
  const at = address.indexOf('@')
  if (at === -1) return address
  return (
    <>
      {address.slice(0, at + 1)}
      <wbr />
      {address.slice(at + 1)}
    </>
  )
}

const ContactPage = () => {
  const t = useTranslations('Contact')
  const layout = useTranslations('Layout')
  const rows = withData(channels)
  const email = rows.find((channel) => channel.key === 'email')
  const links = rows.flatMap((channel) => (channel.key === 'email' ? [] : [channel]))

  return (
    <section className="contact-hero" aria-labelledby="contact-title">
      <div className="contact-hero__dots" aria-hidden="true" />
      <div className="page-container contact-hero__inner">
        <p className="contact-hero__eyebrow">
          {t('Eyebrow')} <span lang="ja">連絡</span>
        </p>
        <h1 id="contact-title" className="contact-hero__title">
          <span>{t('TitleA')}</span> <span>{t('TitleB')}</span>
        </h1>
        {email ? (
          <a className="contact-hero__email" href={email.href}>
            <span id="contact-email">{breakAfterAt(displayFor(email.href))}</span>
          </a>
        ) : null}
        <div className="contact-hero__actions">
          {email ? (
            <CopyEmail
              email={displayFor(email.href)}
              targetId="contact-email"
              labels={{
                copy: t('Copy'),
                copied: t('Copied'),
                failed: t('CopyFailed'),
                copiedAnnounce: t('CopiedAnnounce'),
                failedAnnounce: t('CopyFailedAnnounce'),
              }}
            />
          ) : null}
          {links.map((channel) => (
            <a
              key={channel.key}
              className={`${buttonClassName('secondary')} contact-hero__link`}
              href={channel.href}
              {...(channel.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {t(channel.label)}
              {channel.newTab ? <span className="visually-hidden"> {layout('NewTab')}</span> : null}
            </a>
          ))}
        </div>
        <p className="contact-hero__status">
          <span className="contact-hero__dot" aria-hidden="true" />
          {t('Status')}
        </p>
      </div>
    </section>
  )
}

export default ContactPage
