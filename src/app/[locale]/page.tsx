import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import Hero from '@/home/Hero'
import HomeSections from '@/home/HomeSections'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import { requireLocale } from '@/i18n/requireLocale'
import PersonJsonLd from '@/seo/PersonJsonLd'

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
