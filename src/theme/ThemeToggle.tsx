'use client'

import { Moon, Sun } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import { useTheme } from './useTheme'
import './theme-toggle.css'

const ThemeToggle: React.FC = () => {
  const t = useTranslations('Theme')
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'
  const Icon = dark ? Moon : Sun

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={t('Label')}
      title={t('Label')}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  )
}

export default ThemeToggle
