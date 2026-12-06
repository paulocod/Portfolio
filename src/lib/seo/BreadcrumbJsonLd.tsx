import { useLocale } from 'next-intl'
import { isLocale, routing } from '@/lib/i18n/routing'
import JsonLd, { type BreadcrumbPage, breadcrumbJsonLd } from './jsonLd'

type Props = { page: BreadcrumbPage; post?: { slug: string; title: string } }

const BreadcrumbJsonLd = ({ page, post }: Props) => {
  const raw = useLocale()
  return (
    <JsonLd data={breadcrumbJsonLd(isLocale(raw) ? raw : routing.defaultLocale, { page, post })} />
  )
}

export default BreadcrumbJsonLd
