'use client'

import { Play } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import IconButton from '@/components/ui/IconButton'
import { PauseIcon } from '@/components/ui/icons'
import { useMotion } from './hooks'

const MotionToggle: React.FC = () => {
  const t = useTranslations('Motion')
  const { state, toggle } = useMotion()
  const label = state.system ? t('System') : t('Label')

  return (
    <IconButton
      label={label}
      icon={state.reduced ? <Play weight="fill" aria-hidden="true" /> : <PauseIcon />}
      className="aria-disabled:cursor-default"
      data-toggle="motion"
      onClick={toggle}
      aria-pressed={state.reduced}
      aria-disabled={state.system || undefined}
    />
  )
}

export default MotionToggle
