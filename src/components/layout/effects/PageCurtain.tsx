'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/motion/hooks'
import { createArrivalGate } from '@/lib/transition/arrival'
import { createClickHandler, createCurtain } from '@/lib/transition/controller'

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

const PageCurtain = () => {
  const router = useRouter()
  const pathname = usePathname()
  const reducedMotion = useReducedMotion()
  const overlayRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef(createArrivalGate())
  const reducedRef = useRef(reducedMotion)
  const routerRef = useRef(router)

  useEffect(() => {
    reducedRef.current = reducedMotion
    routerRef.current = router
  }, [reducedMotion, router])

  useLayoutEffect(() => {
    gateRef.current.notify(pathname)
  }, [pathname])

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return

    const curtain = createCurtain({
      overlay,
      gate: { wait: (from) => gateRef.current.wait(from) },
      router: {
        push: (target) => routerRef.current.push(target),
        prefetch: (target) => routerRef.current.prefetch(target),
      },
      page: {
        pathname: () => window.location.pathname,
        scrollToTop: () => window.scrollTo(0, 0),
        focusMain: () => document.getElementById('main-content')?.focus({ preventScroll: true }),
      },
      reducedMotion: () => reducedRef.current,
      nextFrame,
    })

    const handleClick = createClickHandler({
      curtain,
      here: () => ({
        origin: window.location.origin,
        pathname: window.location.pathname,
        search: window.location.search,
      }),
    })

    const onClick = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      handleClick(
        event,
        anchor instanceof HTMLAnchorElement
          ? {
              href: anchor.href,
              target: anchor.target,
              download: anchor.hasAttribute('download'),
              transition: anchor.getAttribute('data-transition'),
            }
          : null,
      )
    }

    const onPopState = () => curtain.abort()

    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  return (
    <div
      ref={overlayRef}
      className="pointer-events-none invisible fixed inset-0 z-[9000] bg-accent motion-off:hidden"
      aria-hidden="true"
    />
  )
}

export default PageCurtain
