import { describe, expect, it } from 'vitest'
import { getPosts } from '@/features/journal/lib/posts'
import { buildLlmsTxt } from '@/lib/seo/llms'
import { siteUrl } from '@/lib/utils/siteUrl'

const posts = { pt: getPosts('pt'), en: getPosts('en') }

describe('rota /llms.txt', () => {
  it('é estática e responde texto puro com o llms.txt do site e os posts', async () => {
    const route = await import('@/app/llms.txt/route')
    expect(route.dynamic).toBe('force-static')
    const response = route.GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8')
    expect(await response.text()).toBe(buildLlmsTxt(siteUrl, posts))
  })

  it.each(['pt', 'en'] as const)('lista o post mais novo em %s com o markdown', async (locale) => {
    const route = await import('@/app/llms.txt/route')
    const base = siteUrl.replace(/\/+$/, '')
    expect(await route.GET().text()).toContain(
      `](${base}/${locale}/journal/${posts[locale][0].slug}.md)`,
    )
  })
})
