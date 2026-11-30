'use client'

import { type RefObject, useEffect, useState } from 'react'
import { observeOnce } from './observeOnce'

export const useInViewOnce = (ref: RefObject<Element | null>, enabled: boolean): boolean => {
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!enabled || seen || !element) return
    return observeOnce(
      element,
      () => setSeen(true),
      typeof IntersectionObserver === 'undefined' ? undefined : IntersectionObserver,
    )
  }, [ref, enabled, seen])

  return seen
}
