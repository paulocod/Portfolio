'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { scrollBehavior, shouldShow } from './scrollTop'

const ScrollToTop = () => {
  const t = useTranslations('Layout')
  const [visible, setVisible] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const update = () => setVisible(shouldShow(window.scrollY))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const goToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior(reducedMotion) })
  }

  return (
    <button
      type="button"
      className="scroll-top"
      aria-label={t('BackToTop')}
      data-visible={visible}
      tabIndex={visible ? 0 : -1}
      onClick={goToTop}
    >
      <span aria-hidden="true">↑</span>
    </button>
  )
}

export default ScrollToTop
