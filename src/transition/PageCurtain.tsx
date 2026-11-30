'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { createArrivalGate } from './arrival'
import { type CurtainStep, curtainPlan } from './curtain'
import { shouldInterceptClick, transitionPath } from './intercept'
import { createTransitionRunner } from './runner'

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

const settle = async () => {
  await nextFrame()
  await nextFrame()
}

const PageCurtain = () => {
  const router = useRouter()
  const pathname = usePathname()
  const reducedMotion = useReducedMotion()
  const overlayRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef(createArrivalGate())
  const reducedRef = useRef(reducedMotion)
  const routerRef = useRef(router)
  const targetRef = useRef('')

  useEffect(() => {
    reducedRef.current = reducedMotion
    routerRef.current = router
  }, [reducedMotion, router])

  useEffect(() => {
    gateRef.current.notify(pathname)
  }, [pathname])

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return

    const play = async (step: CurtainStep) => {
      if (typeof overlay.animate !== 'function') return
      const animation = overlay.animate(step.keyframes, {
        duration: step.duration,
        easing: step.easing,
        fill: 'forwards',
      })
      await animation.finished
    }

    const runner = createTransitionRunner({
      begin: () => routerRef.current.prefetch(targetRef.current),
      enter: async () => {
        overlay.style.visibility = 'visible'
        overlay.style.willChange = 'clip-path'
        overlay.style.pointerEvents = 'auto'
        await play(curtainPlan(reducedRef.current).enter)
      },
      navigate: async () => {
        const target = targetRef.current
        const arrived = gateRef.current.wait(target)
        routerRef.current.push(target)
        await arrived
        await settle()
      },
      scrollToTop: () => {
        if (!targetRef.current.includes('#')) window.scrollTo(0, 0)
      },
      exit: async () => {
        try {
          await play(curtainPlan(reducedRef.current).exit)
        } finally {
          for (const animation of overlay.getAnimations?.() ?? []) animation.cancel()
          overlay.style.visibility = 'hidden'
          overlay.style.willChange = ''
          overlay.style.pointerEvents = 'none'
        }
      },
      focusMain: () => {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      },
    })

    const onClick = (event: MouseEvent) => {
      if (!shouldInterceptClick(event)) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(anchor instanceof HTMLAnchorElement)) return
      const target = transitionPath(
        {
          href: anchor.href,
          target: anchor.target,
          download: anchor.hasAttribute('download'),
          transition: anchor.getAttribute('data-transition'),
        },
        {
          origin: window.location.origin,
          pathname: window.location.pathname,
          search: window.location.search,
        },
      )
      if (target === null) return
      event.preventDefault()
      if (runner.isBusy()) return
      targetRef.current = target
      void runner.run()
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  return <div ref={overlayRef} className="page-curtain" aria-hidden="true" />
}

export default PageCurtain
