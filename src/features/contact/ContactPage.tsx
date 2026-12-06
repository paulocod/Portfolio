import { useTranslations } from 'next-intl'
import { dotGrid, focusRing } from '@/components/ui/styles'
import { channels, displayFor, splitChannels } from '@/lib/content/channels'
import BreadcrumbJsonLd from '@/lib/seo/BreadcrumbJsonLd'
import ContactActions from './ContactActions'

const emailLink =
  'max-w-full self-start border-b-3 border-solid border-accent pb-2 font-mono text-[1.375rem] wrap-anywhere text-text no-underline transition-[color] duration-160 ease-out motion-reduce:transition-none hover:text-accent-text laptop:self-center laptop:text-[2.25rem]'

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
  const { email, links } = splitChannels(channels)

  return (
    <>
      <BreadcrumbJsonLd page="contact" />
      <section
        className="relative flex min-h-[620px] flex-col overflow-hidden bg-bg text-text laptop:min-h-[760px]"
        aria-labelledby="contact-title"
      >
        <div className={dotGrid} aria-hidden="true" />
        <div className="page-container relative flex flex-1 flex-col gap-4 py-6 laptop:items-center laptop:justify-center laptop:gap-5 laptop:py-8 laptop:text-center">
          <p className="m-0 font-mono text-label tracking-label text-text-2 uppercase">
            {t('Eyebrow')} <span lang="ja">連絡</span>
          </p>
          <h1
            id="contact-title"
            className="m-0 font-display text-[min(8.75rem,15vw)] leading-display-l font-bold tracking-display-l uppercase laptop:leading-display-xl [&_span]:block"
          >
            <span>{t('TitleA')}</span> <span>{t('TitleB')}</span>
          </h1>
          {email ? (
            <a className={`${emailLink} ${focusRing}`} href={email.href}>
              <span id="contact-email">{breakAfterAt(displayFor(email.href))}</span>
            </a>
          ) : null}
          <ContactActions
            email={email}
            links={links}
            emailId="contact-email"
            className="flex flex-col gap-4 laptop:flex-row laptop:items-center laptop:gap-3"
          />
          <p className="m-0 flex items-center gap-2 font-mono text-label leading-label tracking-label text-text-2 uppercase laptop:tracking-[normal] laptop:normal-case">
            <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
            {t('Status')}
          </p>
        </div>
      </section>
    </>
  )
}

export default ContactPage
