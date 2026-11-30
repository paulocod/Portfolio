'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { scrollBehavior, shouldShow } from './scrollTop'

const ScrollToTop = () => {
  const t = useTranslations('Layout')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(shouldShow(window.scrollY))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const goToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: scrollBehavior(reduced) })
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
