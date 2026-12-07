import { useTranslations } from 'next-intl'
import { dotGrid, focusRing } from '@/components/ui/styles'
import { channels, displayFor, splitChannels } from '@/lib/content/channels'
import ContactActions from './ContactActions'

const EMAIL_ID = 'home-contact-email'

const emailLink =
  'self-start border-b-3 border-solid border-accent pb-1 font-mono text-[1.375rem] wrap-anywhere text-text no-underline pointer-coarse:min-h-[44px] laptop:self-center laptop:text-[1.875rem]'

const ContactCta = () => {
  const t = useTranslations('Home')
  const { email, links } = splitChannels(channels)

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
        <ContactActions
          email={email}
          links={links}
          emailId={EMAIL_ID}
          className="flex flex-col gap-3 laptop:flex-row laptop:items-center"
          linkClassName="w-full laptop:w-auto"
        />
        <p className="m-0 flex items-center gap-2 font-mono text-label text-text-2">
          <span className="block size-2 rounded-full bg-success" aria-hidden="true" />
          {t('ContactNote')}
        </p>
      </div>
    </section>
  )
}

export default ContactCta
