import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { buttonClassName } from '@/components/ui/Button'
import SectionHead, { sectionClassName } from '@/components/ui/SectionHead'
import { focusRing } from '@/components/ui/styles'
import { getPosts, type PostSummary } from '@/features/journal/lib/posts'
import PostAuthor from '@/features/journal/post/PostAuthor'
import { isLocale, routing } from '@/lib/i18n/routing'
import PostMedia from './PostMedia'
import PostMeta from './PostMeta'

const RECENT = 2

const postLink = `flex flex-1 flex-col border-bw border-solid border-divider bg-surface text-text no-underline shadow-2 transition-transform duration-160 ease-out motion-reduce:transition-none motion-on:hover:-translate-x-1 motion-on:hover:-translate-y-1 ${focusRing}`

const RecentPosts = ({ posts }: { posts?: readonly PostSummary[] }) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const items = (posts ?? getPosts(locale)).slice(0, RECENT)

  return (
    <section className={sectionClassName} aria-labelledby="posts-title">
      <div className="page-container">
        <SectionHead
          id="posts-title"
          title={t('Posts.Title')}
          eyebrow={t('Posts.Eyebrow')}
          jp="記事"
          href={localizedHref(locale, '/journal')}
          linkLabel={t('Posts.All')}
        />
        {items.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-4 p-0 tablet:grid-cols-[repeat(2,minmax(0,1fr))]">
            {items.map((post) => (
              <li key={post.slug} className="flex">
                <Link
                  className={postLink}
                  href={localizedHref(locale, `/journal/${post.slug}`)}
                  prefetch={false}
                  data-cursor="view"
                >
                  <PostMedia
                    post={post}
                    className="aspect-[16/8] border-b-bw border-solid border-divider"
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                  <div className="flex flex-1 flex-col items-start gap-2 p-3 laptop:p-4">
                    <PostMeta post={post} minutes />
                    <h3 className="m-0 font-display text-h3 leading-h2 font-bold tracking-display-l laptop:text-[1.875rem]">
                      {post.title}
                    </h3>
                    <span className="text-[0.9375rem] leading-body text-text-2">
                      {post.summary}
                    </span>
                    <PostAuthor id={post.author} className="mt-auto pt-2" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-text-2">{t('Posts.Empty')}</p>
        )}
        <Link
          className={`${buttonClassName('secondary')} mt-4 w-full laptop:hidden`}
          href={localizedHref(locale, '/journal')}
          prefetch={false}
        >
          {t('Posts.More')}
        </Link>
      </div>
    </section>
  )
}

export default RecentPosts
