'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useReducedMotion } from '../motion/hooks'
import IconButton from '../ui/IconButton'
import { scrollBehavior, shouldShow } from './scrollTop'

const ArrowUp = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M12 20V5M5 11l7-7 7 7" />
  </svg>
)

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
    <div className="scroll-top" data-visible={visible}>
      <IconButton
        label={t('BackToTop')}
        icon={<ArrowUp />}
        tabIndex={visible ? 0 : -1}
        onClick={goToTop}
      />
    </div>
  )
}

export default ScrollToTop
