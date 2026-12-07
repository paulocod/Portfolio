import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ContactCta from '@/features/contact/ContactCta'
import Hero from '@/features/home/Hero'
import Trajectory from '@/features/home/Trajectory'
import RecentPosts from '@/features/journal/list/RecentPosts'
import FeaturedProjects from '@/features/projects/FeaturedProjects'
import { getProjectStats } from '@/lib/content/githubStats'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { requireLocale } from '@/lib/i18n/requireLocale'
import PersonJsonLd from '@/lib/seo/PersonJsonLd'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '', { key: 'home' })

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(requireLocale((await params).locale))
  return (
    <>
      <PersonJsonLd />
      <Hero />
      <Trajectory />
      <FeaturedProjects stats={await getProjectStats()} />
      <RecentPosts />
      <ContactCta />
    </>
  )
}
