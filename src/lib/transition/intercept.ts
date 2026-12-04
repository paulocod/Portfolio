import { routing } from '@/lib/i18n/routing'

export type ClickLike = {
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  defaultPrevented: boolean
}

export type AnchorInfo = {
  href: string
  target: string
  download: boolean
  transition: string | null
}

export type Here = {
  origin: string
  pathname: string
  search: string
}

export const shouldInterceptClick = (event: ClickLike): boolean => {
  if (event.defaultPrevented || event.button !== 0) return false
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
}

const APP_ROUTE = new RegExp(`^/(?:${routing.locales.join('|')})(?:/|$)`)

const parse = (href: string): URL | null => {
  try {
    return new URL(href)
  } catch {
    return null
  }
}

export const transitionPath = (anchor: AnchorInfo, here: Here): string | null => {
  if (anchor.download || anchor.transition === 'off') return null
  if (anchor.target !== '' && anchor.target !== '_self') return null
  const url = parse(anchor.href)
  if (!url || url.origin !== here.origin) return null
  if (url.pathname === here.pathname) return null
  if (!APP_ROUTE.test(url.pathname)) return null
  return `${url.pathname}${url.search}${url.hash}`
}
