import { useTranslations } from 'next-intl'
import CopyEmail from '@/components/copy-email/CopyEmail'
import { buttonClassName } from '@/components/ui/Button'
import { dotGrid, focusRing } from '@/components/ui/styles'
import { channels, displayFor, withData } from '@/lib/content/channels'

const EMAIL_ID = 'home-contact-email'

const emailLink =
  'self-start border-b-3 border-solid border-accent pb-1 font-mono text-[1.375rem] wrap-anywhere text-text no-underline pointer-coarse:min-h-[44px] laptop:self-center laptop:text-[1.875rem]'

const ContactCta = () => {
  const t = useTranslations('Home')
  const contact = useTranslations('Contact')
  const layout = useTranslations('Layout')
  const rows = withData(channels)
  const email = rows.find((channel) => channel.key === 'email')
  const links = rows.flatMap((channel) => (channel.key === 'email' ? [] : [channel]))

  return (
    <section
      className="relative overflow-hidden border-b-bw border-solid border-divider bg-elevated text-text"
      aria-labelledby="contact-title"
    >
      <div className={`${dotGrid} hidden laptop:block`} aria-hidden="true" />
      <div className="page-container relative flex flex-col items-stretch gap-4 py-6 laptop:items-center laptop:py-8 laptop:text-center">
        <p className="m-0 font-mono text-label tracking-label text-text-2 uppercase">
          {t('ContactEyebrow')} · <span lang="ja">連絡</span>
        </p>
        <h2
          id="contact-title"
          className="m-0 font-display text-display-l leading-display-l font-bold tracking-display-l wrap-anywhere uppercase laptop:text-[7.5rem] laptop:leading-display-xl [&>span]:block laptop:[&>span]:inline"
        >
          <span>{t('ContactTitleA')}</span> <span>{t('ContactTitleB')}</span>
        </h2>
        {email ? (
          <a className={`${emailLink} ${focusRing}`} href={email.href}>
            <span id={EMAIL_ID}>{displayFor(email.href)}</span>
          </a>
        ) : null}
        <div className="flex flex-col gap-3 laptop:flex-row laptop:items-center">
          {email ? (
            <CopyEmail
              className="laptop:w-auto"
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
              className={`${buttonClassName('secondary')} w-full laptop:w-auto`}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {contact(channel.label)}
              <span className="visually-hidden"> {layout('NewTab')}</span>
            </a>
          ))}
        </div>
        <p className="m-0 flex items-center gap-2 font-mono text-label text-text-2">
          <span className="block size-2 rounded-full bg-success" aria-hidden="true" />
          {t('ContactNote')}
        </p>
      </div>
    </section>
  )
}

export default ContactCta
