import type { Metadata } from 'next'
import Hero from '@/home/Hero'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import HomeClient from '../../components/HomeClient'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params)

export default function Home() {
  return (
    <>
      <Hero />
      <HomeClient />
    </>
  )
}
