'use client'

import { useTranslations } from 'next-intl'
import IconButton from '@/components/ui/IconButton'
import { ThemeIcon } from '@/components/ui/icons'
import { useTheme } from '@/lib/theme/useTheme'
import { cn } from '@/lib/utils/cn'

const ThemeToggle: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations('Theme')
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'

  return (
    <IconButton
      label={t('Label')}
      icon={<ThemeIcon />}
      className={cn('hover:bg-elevated aria-pressed:bg-surface aria-pressed:text-text', className)}
      data-toggle="theme"
      onClick={toggle}
      aria-pressed={dark}
    />
  )
}

export default ThemeToggle
