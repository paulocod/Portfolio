import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { notFoundTarget } from './i18n/knownRoutes'
import { routing } from './i18n/routing'

const intl = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const target = notFoundTarget(request.nextUrl.pathname)
  if (target === null) return intl(request)
  return NextResponse.rewrite(new URL(target, request.url), {
    status: 404,
    headers: { 'x-robots-tag': 'noindex' },
  })
}

export const config = {
  matcher: ['/((?!_next|_vercel|.*\\..*).*)', '/(en|pt)/:path*'],
}
