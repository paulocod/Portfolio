import { setRequestLocale } from 'next-intl/server'
import { requireLocale } from '@/i18n/requireLocale'
import NotFoundPage from '@/notfound/NotFoundPage'
import { rubikGlitch } from '@/notfound/rubik'

export default async function NaoEncontrada({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale)
  setRequestLocale(locale)
  return <NotFoundPage numeralClassName={rubikGlitch.className} />
}
