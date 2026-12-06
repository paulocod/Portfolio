import { useTranslations } from 'next-intl'
import type { RepoStats } from '@/lib/content/githubStats'

type Props = {
  stats?: RepoStats
}

const RepoStatsLine = ({ stats }: Props) => {
  const t = useTranslations('Projects')

  if (!stats) return null

  return (
    <p className="m-0 flex flex-wrap gap-3 font-mono text-label tracking-label text-text-2 uppercase">
      <span>
        <span aria-hidden="true">★</span> {t('Stats.Stars', { count: stats.stars })}
      </span>
      <span>
        <span aria-hidden="true">⑂</span> {t('Stats.Forks', { count: stats.forks })}
      </span>
    </p>
  )
}

export default RepoStatsLine
