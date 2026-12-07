import { getPosts } from '@/features/journal/lib/posts'
import { buildLlmsTxt } from '@/lib/seo/llms'
import { siteUrl } from '@/lib/utils/siteUrl'

export const dynamic = 'force-static'

export function GET() {
  return new Response(buildLlmsTxt(siteUrl, { pt: getPosts('pt'), en: getPosts('en') }), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
