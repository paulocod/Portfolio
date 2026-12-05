import { describe, expect, it } from 'vitest'
import { readBrandColors } from '@/lib/seo/brand'
import manifest from './manifest'

describe('manifest', () => {
  const brand = readBrandColors()
  const data = manifest()

  it('abre na raiz como app instalado', () => {
    expect(data.start_url).toBe('/')
    expect(data.display).toBe('standalone')
  })

  it('usa o fundo do tema escuro como tema e fundo', () => {
    expect(data.theme_color).toBe(brand.background)
    expect(data.background_color).toBe(brand.background)
  })

  it('traz os ícones PNG de 192 e 512 como any e, em entradas separadas, como maskable', () => {
    expect(data.icons).toEqual([
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ])
  })
})
