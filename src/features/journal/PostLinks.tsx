import { useTranslations } from 'next-intl'
import type { CitedLink } from '../../lib/content/journalPost'

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

type Props = { links: readonly CitedLink[]; titleId: string }

const PostLinks = ({ links, titleId }: Props) => {
  const t = useTranslations('Journal.Post')
  return (
    <section className="post-links" aria-labelledby={titleId}>
      <h2 id={titleId} className="post-links__label">
        {t('Links')}
      </h2>
      <ul className="post-links__list">
        {links.map((link) => (
          <li key={link.url}>
            <a
              className="post-links__link"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="post-links__title">{link.label}</span>
              <span className="post-links__host">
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
