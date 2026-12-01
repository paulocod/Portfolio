import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CasePage from '@/case/CasePage'
import { isCaseSlug } from '@/content/projects'
import { localizedMetadata } from '@/i18n/localizedMetadata'

type Params = Promise<{ locale: string; slug: string }>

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
