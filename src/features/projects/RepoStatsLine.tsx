import { useTranslations } from 'next-intl'
import { ForkIcon, StarIcon } from '@/components/ui/icons'
import type { RepoStats } from '@/lib/content/githubStats'

type Props = {
  stats?: RepoStats
}

const RepoStatsLine = ({ stats }: Props) => {
  const t = useTranslations('Projects')

  if (!stats) return null

  return (
    <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 font-mono text-label tracking-label text-text-2 uppercase">
      <span className="inline-flex items-center gap-2">
        <StarIcon className="size-[1.5rem] text-accent-text" />
        {t('Stats.Stars', { count: stats.stars })}
      </span>
      <span className="inline-flex items-center gap-2">
        <ForkIcon className="size-[1.5rem] text-accent-text" />
        {t('Stats.Forks', { count: stats.forks })}
      </span>
    </p>
  )
}

export default RepoStatsLine
