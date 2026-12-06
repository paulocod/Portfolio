'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '@/lib/motion/hooks'
import { isStageVisible } from '@/lib/scene/orbit'
import { cn } from '@/lib/utils/cn'
import { layerShiftY, normalizePointer, scrollProgress } from './layers'

const factor = (value: number): CSSProperties => ({ '--plane-factor': value }) as CSSProperties

const LAYER =
  'absolute box-border motion-on:transition-transform motion-on:duration-120 motion-on:ease-out motion-on:[transform:translate3d(calc(var(--layer-x,0)*var(--plane-range)*var(--plane-factor)),calc(var(--layer-y,0)*var(--plane-range)*var(--plane-factor)),0)]'

const VARIABLES = ['--layer-x', '--layer-y'] as const

const AboutLayers = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const finePointer = useMedia('(pointer: fine)')

  useEffect(() => {
    const element = ref.current
    if (reducedMotion || !element) return
    const hero = element.closest('[data-about-hero]')
    let frame = 0
    let x = 0
    let y = 0

    const update = () => {
      frame = 0
      if (!isStageVisible(element.getBoundingClientRect(), window.innerHeight)) return
      const range = hero?.getBoundingClientRect().height ?? 0
      element.style.setProperty('--layer-x', String(x))
      element.style.setProperty(
        '--layer-y',
        String(layerShiftY(y, scrollProgress(window.scrollY, range))),
      )
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }
    const onPointer = (event: PointerEvent) => {
      x = normalizePointer(event.clientX, window.innerWidth)
      y = normalizePointer(event.clientY, window.innerHeight)
      schedule()
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('pointermove', onPointer)
      if (frame !== 0) cancelAnimationFrame(frame)
      for (const name of VARIABLES) element.style.removeProperty(name)
    }
  }, [reducedMotion, finePointer])

  return (
    <div
      ref={ref}
      className="relative mx-auto mt-2 h-[304px] w-[340px] max-w-full [--plane-range:100px] laptop:mt-0 min-[1366px]:h-[420px] min-[1366px]:w-[460px]"
      data-about-layers
    >
      <div
        className={cn(
          LAYER,
          'top-[15px] left-0 h-[252px] w-[281px] border-bw border-solid border-divider bg-elevated min-[1366px]:top-[20px] min-[1366px]:h-[340px] min-[1366px]:w-[380px]',
        )}
        style={factor(0.1)}
        aria-hidden="true"
      />
      <div
        className={cn(
          LAYER,
          'top-[44px] left-[44px] h-[237px] w-[281px] border-bw border-solid border-bg bg-focus min-[1366px]:top-[60px] min-[1366px]:left-[60px] min-[1366px]:h-[320px] min-[1366px]:w-[380px]',
        )}
        style={factor(0.25)}
        aria-hidden="true"
      />
      <div
        className={cn(
          LAYER,
          'top-[74px] left-[89px] grid h-[222px] w-[252px] place-items-center border-bw border-solid border-bg bg-[repeating-linear-gradient(135deg,var(--elevated)_0_10px,var(--surface)_10px_20px)] shadow-[6px_6px_0_var(--accent)] min-[1366px]:top-[100px] min-[1366px]:left-[120px] min-[1366px]:h-[300px] min-[1366px]:w-[340px] min-[1366px]:shadow-[8px_8px_0_var(--accent)]',
        )}
        style={factor(0.4)}
      >
        {children}
      </div>
    </div>
  )
}

export default AboutLayers
