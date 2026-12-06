'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import { useReducedMotion } from '@/lib/motion/hooks'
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
    <div
      className="fixed right-3 bottom-3 z-40 flex transition-[opacity,visibility] duration-160 ease-out motion-off:transition-none tablet:right-4 tablet:bottom-4 data-[visible=false]:pointer-events-none data-[visible=false]:invisible data-[visible=false]:opacity-0"
      data-visible={visible}
    >
      <button
        type="button"
        className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-bw border-solid border-bg bg-accent p-0 font-mono text-[1.375rem] leading-none font-bold text-on-accent shadow-[4px_4px_0_var(--text)] transition-[transform,box-shadow] duration-160 ease-out motion-off:transition-none hover:shadow-[6px_6px_0_var(--text)] motion-on:hover:[transform:translate(-2px,-2px)] ${focusRing}`}
        aria-label={t('BackToTop')}
        title={t('BackToTop')}
        tabIndex={visible ? 0 : -1}
        onClick={goToTop}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  )
}

export default ScrollToTop
