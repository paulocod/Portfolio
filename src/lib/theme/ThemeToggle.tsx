'use client'

import { useTranslations } from 'next-intl'
import IconButton from '../../components/ui/IconButton'
import { ThemeIcon } from '../../components/ui/icons'
import { useTheme } from './useTheme'
import './theme-toggle.css'

const ThemeToggle: React.FC = () => {
  const t = useTranslations('Theme')
  const [theme, toggle] = useTheme()
  const dark = theme === 'dark'

  return (
    <IconButton
      label={t('Label')}
      icon={<ThemeIcon />}
      data-toggle="theme"
      onClick={toggle}
      aria-pressed={dark}
    />
  )
}

export default ThemeToggle
