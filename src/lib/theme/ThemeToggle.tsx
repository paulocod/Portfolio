'use client'

import { useTranslations } from 'next-intl'
import IconButton from '@/components/ui/IconButton'
import { ThemeIcon } from '@/components/ui/icons'
import { cn } from '@/lib/utils/cn'
import { useTheme } from './useTheme'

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
