import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import { siteUrl } from '../../lib/utils/siteUrl'
import CopyLink from './CopyLink'

const PostShare = ({ slug }: { slug: string }) => {
  const t = useTranslations('Journal')
  const locale = useLocale()
  const url = `${siteUrl}${localizedHref(locale, `/journal/${slug}`)}`
  return (
    <div className="post-share">
      <p className="post-share__label">{t('Post.Share')}</p>
      <div className="post-share__items">
        <CopyLink
          label={t('Post.CopyLink')}
          copied={t('Post.Copied')}
          failed={t('Post.CopyFailed')}
        />
        <a
          className="post-share__item"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('Post.LinkedInLabel')}
        >
          {t('Post.LinkedIn')}
        </a>
        <a
          className="post-share__item"
          href={localizedHref(locale, '/journal/feed.xml')}
          type="application/rss+xml"
          aria-label={t('RssLabel')}
        >
          {t('Rss')}
        </a>
      </div>
    </div>
  )
}

export default PostShare
