import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { MARKDOWN_SEGMENT, MARKDOWN_SUFFIX, notFoundTarget } from './lib/i18n/knownRoutes'
import { isLocale, routing } from './lib/i18n/routing'

const intl = createMiddleware(routing)

const markdownTarget = (pathname: string): string | null => {
  const [locale, section, file, ...extra] = pathname.split('/').filter(Boolean)
  if (!isLocale(locale) || section !== 'journal' || extra.length > 0) return null
  if (!file?.endsWith(MARKDOWN_SUFFIX)) return null
  return `/${locale}/journal/${file.slice(0, -MARKDOWN_SUFFIX.length)}/${MARKDOWN_SEGMENT}`
}

const isInternalMarkdown = (pathname: string): boolean => {
  const [locale, section, , segment, ...extra] = pathname.split('/').filter(Boolean)
  return (
    isLocale(locale) && section === 'journal' && segment === MARKDOWN_SEGMENT && extra.length === 0
  )
}

export default function proxy(request: NextRequest) {
  const target = notFoundTarget(request.nextUrl.pathname)
  if (target === null) {
    const markdown = markdownTarget(request.nextUrl.pathname)
    if (markdown !== null) return NextResponse.rewrite(new URL(markdown, request.url))
    return intl(request)
  }
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-site-locale', target.split('/')[1])
  const init = { request: { headers: requestHeaders }, headers: { 'x-robots-tag': 'noindex' } }
  if (
    isLocale(request.nextUrl.pathname.split('/')[1]) &&
    !isInternalMarkdown(request.nextUrl.pathname)
  )
    return NextResponse.next(init)
  return NextResponse.rewrite(new URL(target, request.url), init)
}

export const config = {
  matcher: ['/((?!_next|_vercel|.*\\..*).*)', '/(en|pt)/:path*'],
}
