'use client'

import { Moon, Sun } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import IconButton from '../ui/IconButton'
import { useTheme } from './useTheme'
import './theme-toggle.css'

const ThemeToggle: React.FC = () => {
  const t = useTranslations('Theme')
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'
  const Icon = dark ? Moon : Sun

  return (
    <IconButton
      label={t('Label')}
      icon={<Icon aria-hidden="true" />}
      data-toggle="theme"
      onClick={toggle}
      aria-pressed={dark}
    />
  )
}

export default ThemeToggle
