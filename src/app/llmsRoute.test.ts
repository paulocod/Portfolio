import { describe, expect, it } from 'vitest'
import { buildLlmsTxt } from '@/lib/seo/llms'
import { siteUrl } from '@/lib/utils/siteUrl'

describe('rota /llms.txt', () => {
  it('é estática e responde texto puro com o llms.txt do site', async () => {
    const route = await import('@/app/llms.txt/route')
    expect(route.dynamic).toBe('force-static')
    const response = route.GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8')
    expect(await response.text()).toBe(buildLlmsTxt(siteUrl))
  })
})
