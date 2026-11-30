import type { Metadata } from 'next'
import { localizedMetadata } from '@/i18n/localizedMetadata'
import ProjectsPage from '@/projects/ProjectsPage'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/projetos', { key: 'projects' })

export default function Projetos() {
  return <ProjectsPage />
}
