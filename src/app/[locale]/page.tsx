import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import Hero from '@/features/home/Hero'
import HomeSections from '@/features/home/HomeSections'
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
      <HomeSections />
    </>
  )
}
