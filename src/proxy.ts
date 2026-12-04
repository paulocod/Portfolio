import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { notFoundTarget } from './lib/i18n/knownRoutes'
import { isLocale, routing } from './lib/i18n/routing'

const intl = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const target = notFoundTarget(request.nextUrl.pathname)
  if (target === null) return intl(request)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-site-locale', target.split('/')[1])
  const init = { request: { headers: requestHeaders }, headers: { 'x-robots-tag': 'noindex' } }
  if (isLocale(request.nextUrl.pathname.split('/')[1])) return NextResponse.next(init)
  return NextResponse.rewrite(new URL(target, request.url), init)
}

export const config = {
  matcher: ['/((?!_next|_vercel|.*\\..*).*)', '/(en|pt)/:path*'],
}
