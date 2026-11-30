import type { Metadata } from 'next'
import Hero from '@/home/Hero'
import HomeSections from '@/home/HomeSections'
import { localizedMetadata } from '@/i18n/localizedMetadata'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '', { key: 'home' })

export default function Home() {
  return (
    <>
      <Hero />
      <HomeSections />
    </>
  )
}
