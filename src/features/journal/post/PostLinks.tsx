import { useTranslations } from 'next-intl'
import { focusRing } from '@/components/ui/styles'
import { ACCENT_LABEL } from '@/features/journal/post/styles'
import type { CitedLink } from '@/lib/content/journalPost'

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

type Props = { links: readonly CitedLink[]; titleId: string }

const PostLinks = ({ links, titleId }: Props) => {
  const t = useTranslations('Journal.Post')
  return (
    <section className="flex flex-col gap-2" aria-labelledby={titleId}>
      <h2 id={titleId} className={ACCENT_LABEL}>
        {t('Links')}
      </h2>
      <ul className="m-0 list-none border-b-bw border-solid border-divider p-0">
        {links.map((link) => (
          <li key={link.url}>
            <a
              className={`group/link flex min-h-[44px] flex-col justify-center gap-1 border-t-bw border-solid border-divider py-2 text-body text-text no-underline ${focusRing}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="min-w-0 text-text [overflow-wrap:anywhere] group-hover/link:text-accent-text">
                {link.label}
              </span>
              <span className="min-w-0 font-mono text-caption text-text-2 [overflow-wrap:anywhere]">
                {host(link.url)} <span aria-hidden="true">↗</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PostLinks
