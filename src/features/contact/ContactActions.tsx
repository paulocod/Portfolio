import { useTranslations } from 'next-intl'
import { buttonClassName } from '@/components/ui/Button'
import CopyEmail from '@/components/ui/CopyEmail'
import { umamiEvent } from '@/lib/analytics/umami'
import { type Channel, displayFor } from '@/lib/content/channels'
import { cn } from '@/lib/utils/cn'

type Props = {
  email: Extract<Channel, { key: 'email' }> | undefined
  links: readonly Extract<Channel, { newTab: true }>[]
  emailId: string
  className: string
  linkClassName?: string
}

const ContactActions = ({ email, links, emailId, className, linkClassName }: Props) => {
  const t = useTranslations('Contact')
  const layout = useTranslations('Layout')

  return (
    <div className={className}>
      {email ? (
        <CopyEmail
          className="laptop:w-auto"
          email={displayFor(email.href)}
          targetId={emailId}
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
          className={cn(buttonClassName('secondary'), linkClassName)}
          href={channel.href}
          target="_blank"
          rel="me noopener noreferrer"
          {...umamiEvent('contact-link', { rede: channel.key })}
        >
          {t(channel.label)}
          <span className="visually-hidden"> {layout('NewTab')}</span>
        </a>
      ))}
    </div>
  )
}

export default ContactActions
