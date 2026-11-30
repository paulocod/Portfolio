import { isEntering } from './phase'

export const ROOT_MARGIN = '0px 0px -15% 0px'

export const observeOnce = (
  element: Element,
  onEnter: () => void,
  Observer: typeof IntersectionObserver | undefined,
): (() => void) => {
  if (!Observer) {
    onEnter()
    return () => {}
  }
  const observer = new Observer(
    (entries) => {
      if (!isEntering(entries)) return
      onEnter()
      observer.disconnect()
    },
    { rootMargin: ROOT_MARGIN },
  )
  observer.observe(element)
  return () => observer.disconnect()
}
