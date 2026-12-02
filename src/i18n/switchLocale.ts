import { isLocale, type Locale } from './routing'

const firstSegment = (pathname: string): string => pathname.split('/')[1] ?? ''

export const localeFromPathname = (pathname: string): Locale | null => {
  const segment = firstSegment(pathname)
  return isLocale(segment) ? segment : null
}

export const switchLocalePath = (
  pathname: string,
  target: Locale,
  search = '',
  hash = '',
): string => {
  const current = localeFromPathname(pathname)
  const rest = current ? pathname.slice(current.length + 1) : pathname
  const path = rest === '/' && !current ? '' : rest
  return `/${target}${path}${search}${hash}`
}
