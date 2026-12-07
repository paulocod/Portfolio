'use client'

import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { useReducedMotion } from './hooks'

const loadFeatures = () => import('./domMinFeatures').then((module) => module.default)

const MotionProvider = ({ children }: { children: ReactNode }) => {
  const reducedMotion = useReducedMotion()

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>{children}</MotionConfig>
    </LazyMotion>
  )
}

export default MotionProvider
