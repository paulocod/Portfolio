'use client'

import { Pause, Play } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import IconButton from '../ui/IconButton'
import { useMotion } from './hooks'
import './motion-toggle.css'

const MotionToggle: React.FC = () => {
  const t = useTranslations('Motion')
  const { state, toggle } = useMotion()
  const label = state.system ? t('System') : t('Label')

  return (
    <IconButton
      label={label}
      icon={
        state.reduced ? (
          <Play weight="bold" aria-hidden="true" />
        ) : (
          <Pause weight="bold" aria-hidden="true" />
        )
      }
      data-toggle="motion"
      onClick={toggle}
      aria-pressed={state.reduced}
      aria-disabled={state.system || undefined}
    />
  )
}

export default MotionToggle
