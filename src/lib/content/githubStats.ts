import { PROJECT_CONTENT } from './projects'

export type RepoStats = { readonly stars: number; readonly forks: number }

export type ProjectStats = Readonly<Record<string, RepoStats>>

type Request = typeof fetch

const API = 'https://api.github.com/repos'

const REVALIDATE_SECONDS = 86400

export const parseGithubRepo = (url: string): { owner: string; name: string } | null => {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') return null
  const [owner, name] = parsed.pathname.split('/').filter(Boolean)
  if (!owner || !name) return null
  return { owner, name: name.replace(/\.git$/, '') }
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

export const fetchRepoStats = async (
  repository: string,
  request: Request = fetch,
): Promise<RepoStats | null> => {
  const repo = parseGithubRepo(repository)
  if (!repo) return null
  try {
    const response = await request(`${API}/${repo.owner}/${repo.name}`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (data === null || typeof data !== 'object') return null
    const { stargazers_count: stars, forks_count: forks } = data as Record<string, unknown>
    return isCount(stars) && isCount(forks) ? { stars, forks } : null
  } catch {
    return null
  }
}

export const getRepoStatsFor = async (
  repositories: readonly (string | undefined)[],
  request: Request = fetch,
): Promise<ProjectStats> => {
  const unique = [...new Set(repositories.filter((item): item is string => Boolean(item)))]
  const entries = await Promise.all(
    unique.map(
      async (repository) => [repository, await fetchRepoStats(repository, request)] as const,
    ),
  )
  const found: Record<string, RepoStats> = {}
  for (const [repository, stats] of entries) if (stats) found[repository] = stats
  return found
}

export const getProjectStats = (): Promise<ProjectStats> =>
  getRepoStatsFor(PROJECT_CONTENT.map((project) => project.repository))
