'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '../../lib/motion/hooks'
import { cursorEnabled, modeFor } from './cursorMode'

const POINTERS = ['mouse', 'pen']

export const CursorRing = () => {
  const t = useTranslations('Layout')
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ringRef.current
    if (!ring) return

    const onMove = (event: PointerEvent) => {
      if (!POINTERS.includes(event.pointerType)) return
      ring.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      ring.dataset.visible = 'true'
    }

    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null
      ring.dataset.mode = modeFor(target)
    }

    const onLeave = () => {
      ring.dataset.visible = 'false'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div
      ref={ringRef}
      className="cursor"
      data-mode="default"
      data-visible="false"
      aria-hidden="true"
    >
      <span className="cursor__label">{t('CursorView')}</span>
    </div>
  )
}

const Cursor = () => {
  const finePointer = useMedia('(pointer: fine)')
  const reducedMotion = useReducedMotion()
  return cursorEnabled({ finePointer, reducedMotion }) ? <CursorRing /> : null
}

export default Cursor
