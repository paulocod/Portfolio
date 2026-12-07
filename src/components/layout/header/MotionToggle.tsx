'use client'

import { Play } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import IconButton from '@/components/ui/IconButton'
import { PauseIcon } from '@/components/ui/icons'
import { useMotion } from '@/lib/motion/hooks'
import { cn } from '@/lib/utils/cn'

const MotionToggle: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations('Motion')
  const { state, toggle } = useMotion()
  const label = state.system ? t('System') : t('Label')

  return (
    <IconButton
      label={label}
      icon={state.reduced ? <Play weight="fill" aria-hidden="true" /> : <PauseIcon />}
      className={cn('aria-disabled:cursor-default', className)}
      data-toggle="motion"
      onClick={toggle}
      aria-pressed={state.reduced}
      aria-disabled={state.system || undefined}
    />
  )
}

export default MotionToggle
