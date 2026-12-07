import type { Metadata } from 'next'
import ProjectsPage from '@/features/projects/ProjectsPage'
import { getProjectStats } from '@/lib/content/githubStats'
import { parseProjectsQuery } from '@/lib/content/projectsQuery'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'

export const generateMetadata = ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => localizedMetadata(params, '/projetos', { key: 'projects' })

export default async function Projetos({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <ProjectsPage query={parseProjectsQuery(await searchParams)} stats={await getProjectStats()} />
  )
}
