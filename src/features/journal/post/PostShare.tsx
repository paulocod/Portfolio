import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { SHARE_ITEM } from '@/features/journal/post/styles'
import { umamiEvent } from '@/lib/analytics/umami'
import { siteUrl } from '@/lib/utils/siteUrl'
import CopyLink from './CopyLink'

const PostShare = ({ slug }: { slug: string }) => {
  const t = useTranslations('Journal')
  const locale = useLocale()
  const url = `${siteUrl}${localizedHref(locale, `/journal/${slug}`)}`
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 hidden font-mono text-label tracking-label text-text-2 uppercase laptop:block">
        {t('Post.Share')}
      </p>
      <div className="flex flex-wrap gap-2">
        <CopyLink
          label={t('Post.CopyLink')}
          copied={t('Post.Copied')}
          failed={t('Post.CopyFailed')}
        />
        <a
          className={SHARE_ITEM}
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('Post.LinkedInLabel')}
          {...umamiEvent('post-share', { rede: 'linkedin' })}
        >
          {t('Post.LinkedIn')}
        </a>
        <a
          className={SHARE_ITEM}
          href={localizedHref(locale, '/journal/feed.xml')}
          type="application/rss+xml"
          aria-label={t('RssLabel')}
          {...umamiEvent('rss-subscribe', { onde: 'post' })}
        >
          {t('Rss')}
        </a>
      </div>
    </div>
  )
}

export default PostShare
