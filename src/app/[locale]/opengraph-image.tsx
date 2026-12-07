import { requireLocale } from '@/lib/i18n/requireLocale'
import { routing } from '@/lib/i18n/routing'
import { defaultCard } from '@/lib/seo/og/ogCard'
import { renderOgImage } from '@/lib/seo/og/ogImage'
import { messages } from '@/messages'

export const alt = messages[routing.defaultLocale].Seo.Og.Alt

export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export const dynamicParams = false

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale)
  return renderOgImage(defaultCard(locale))
}
