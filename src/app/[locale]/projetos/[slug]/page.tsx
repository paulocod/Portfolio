import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CasePage from '@/features/case/CasePage'
import { getCaseSlugs, isCaseSlug } from '@/lib/content/projects'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { routing } from '@/lib/i18n/routing'

type Params = Promise<{ locale: string; slug: string }>

export const dynamicParams = false

export const generateStaticParams = () =>
  routing.locales.flatMap((locale) => getCaseSlugs().map((slug) => ({ locale, slug })))

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const { slug } = await params
  if (!isCaseSlug(slug)) notFound()
  return localizedMetadata(params, `/projetos/${slug}`, { key: 'case', slug })
}

export default async function Caso({ params }: { params: Params }) {
  const { slug } = await params
  if (!isCaseSlug(slug)) notFound()
  return <CasePage slug={slug} />
}
