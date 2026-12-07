'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '@/lib/motion/hooks'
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
      className="group/cursor pointer-events-none fixed top-0 left-0 z-[10000] mt-[-12px] ml-[-12px] grid size-[24px] place-items-center rounded-full border-2 border-solid border-text [transition:transform_120ms_ease-out,width_200ms_ease-out,height_200ms_ease-out,margin_200ms_ease-out,background-color_160ms_ease-out,border-color_160ms_ease-out,opacity_160ms_ease-out] motion-off:[transition:none] data-[mode=link]:mt-[-18px] data-[mode=link]:ml-[-18px] data-[mode=link]:size-[36px] data-[mode=view]:mt-[-32px] data-[mode=view]:ml-[-32px] data-[mode=view]:size-[64px] data-[mode=view]:border-bg data-[mode=view]:bg-accent data-[visible=false]:opacity-0"
      data-mode="default"
      data-visible="false"
      aria-hidden="true"
    >
      <span className="font-mono text-[12px] font-bold tracking-[0.1em] text-on-accent opacity-0 transition-[opacity] duration-120 ease-out group-data-[mode=view]/cursor:opacity-100">
        {t('CursorView')}
      </span>
    </div>
  )
}

const Cursor = () => {
  const finePointer = useMedia('(pointer: fine)')
  const reducedMotion = useReducedMotion()
  return cursorEnabled({ finePointer, reducedMotion }) ? <CursorRing /> : null
}

export default Cursor
