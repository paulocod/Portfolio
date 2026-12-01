import { requireLocale } from '@/i18n/requireLocale'
import { routing } from '@/i18n/routing'
import { messages } from '@/messages'
import { defaultCard } from '@/seo/ogCard'
import { renderOgImage } from '@/seo/ogImage'

export const alt = messages[routing.defaultLocale].Seo.Og.Alt

export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export const dynamicParams = false

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale)
  return renderOgImage(defaultCard(locale))
}
