import type { Metadata } from 'next'
import { requireLocale } from '@/i18n/requireLocale'
import { pageTitle } from '@/i18n/titles'
import NotFoundPage from '@/notfound/NotFoundPage'
import { rubikGlitch } from '@/notfound/rubik'

type Params = Promise<{ locale: string }>

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const locale = requireLocale((await params).locale)
  return {
    title: pageTitle(locale, { key: 'notFound' }),
    robots: { index: false, follow: false },
  }
}

export default function NaoEncontrada() {
  return <NotFoundPage numeralClassName={rubikGlitch.className} />
}
