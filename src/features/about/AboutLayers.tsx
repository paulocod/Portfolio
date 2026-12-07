'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '@/lib/motion/hooks'
import { isStageVisible } from '@/lib/scene/orbit'
import { cn } from '@/lib/utils/cn'
import {
  approach,
  isSettled,
  layerShiftY,
  normalizePointer,
  planeTransform,
  scrollProgress,
} from './layers'

const factor = (value: number): CSSProperties => ({ '--plane-factor': value }) as CSSProperties

const LAYER = 'absolute box-border'

const FRAME_MS = 16

const MAX_STEP_MS = 50

const AboutLayers = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const finePointer = useMedia('(pointer: fine)')

  useEffect(() => {
    const element = ref.current
    if (reducedMotion || !element) return
    const planes = [...element.children] as HTMLElement[]
    const factors = planes.map(
      (plane) => Number.parseFloat(plane.style.getPropertyValue('--plane-factor')) || 0,
    )
    const hero = element.closest('[data-about-hero]')
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let pointerX = 0
    let pointerY = 0
    let frame = 0
    let last = 0
    let dirty = false

    const write = () => {
      planes.forEach((plane, index) => {
        plane.style.transform = planeTransform(current.x, current.y, factors[index])
      })
    }

    const measure = () => {
      dirty = false
      if (!isStageVisible(element.getBoundingClientRect(), window.innerHeight)) return
      const range = hero?.getBoundingClientRect().height ?? 0
      target.x = pointerX
      target.y = layerShiftY(pointerY, scrollProgress(window.scrollY, range))
    }

    const settled = () => isSettled(current.x, target.x) && isSettled(current.y, target.y)

    const step = (time: number) => {
      frame = 0
      if (dirty) measure()
      const elapsed = last === 0 ? FRAME_MS : Math.min(time - last, MAX_STEP_MS)
      last = time
      current.x = approach(current.x, target.x, elapsed)
      current.y = approach(current.y, target.y, elapsed)
      if (settled()) {
        current.x = target.x
        current.y = target.y
        last = 0
      } else frame = requestAnimationFrame(step)
      write()
    }

    const request = () => {
      dirty = true
      if (frame === 0) frame = requestAnimationFrame(step)
    }

    const onPointer = (event: PointerEvent) => {
      pointerX = normalizePointer(event.clientX, window.innerWidth)
      pointerY = normalizePointer(event.clientY, window.innerHeight)
      request()
    }

    for (const plane of planes) plane.style.willChange = 'transform'
    measure()
    write()
    if (!settled()) frame = requestAnimationFrame(step)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      window.removeEventListener('pointermove', onPointer)
      if (frame !== 0) cancelAnimationFrame(frame)
      for (const plane of planes) {
        plane.style.removeProperty('transform')
        plane.style.removeProperty('will-change')
      }
    }
  }, [reducedMotion, finePointer])

  return (
    <div
      ref={ref}
      className="relative mx-auto mt-2 h-[304px] w-[340px] max-w-full laptop:mt-0 min-[1366px]:h-[420px] min-[1366px]:w-[460px]"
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
