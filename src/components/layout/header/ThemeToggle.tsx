'use client'

import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'
import IconButton from '@/components/ui/IconButton'
import { ThemeIcon } from '@/components/ui/icons'
import { startThemeFade } from '@/lib/theme/themeFade'
import { cn } from '@/lib/utils/cn'

const noop = () => {}

const useMounted = () =>
  useSyncExternalStore(
    () => noop,
    () => true,
    () => false,
  )

const ThemeToggle: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations('Theme')
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const dark = !mounted || resolvedTheme !== 'light'

  const toggle = () => {
    startThemeFade(document)
    setTheme(dark ? 'light' : 'dark')
  }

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
