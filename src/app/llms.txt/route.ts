import { buildLlmsTxt } from '@/lib/seo/llms'
import { siteUrl } from '@/lib/utils/siteUrl'

export const dynamic = 'force-static'

export function GET() {
  return new Response(buildLlmsTxt(siteUrl), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
