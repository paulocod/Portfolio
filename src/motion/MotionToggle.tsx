'use client'

import { Pause, Play } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import { useMotion } from './hooks'
import './motion-toggle.css'

const MotionToggle: React.FC = () => {
  const t = useTranslations('Motion')
  const { state, toggle } = useMotion()
  const label = state.system ? t('System') : t('Label')

  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={toggle}
      aria-pressed={state.reduced}
      aria-disabled={state.system || undefined}
      aria-label={label}
      title={label}
    >
      {state.reduced ? (
        <Play size={20} weight="bold" aria-hidden="true" />
      ) : (
        <Pause size={20} weight="bold" aria-hidden="true" />
      )}
    </button>
  )
}

export default MotionToggle
