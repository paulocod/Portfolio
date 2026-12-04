import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readBrandColors } from '../lib/seo/brand'
import manifest, { dynamic } from './manifest'

describe('manifest', () => {
  const brand = readBrandColors()
  const data = manifest()

  it('identifica o site pelo nome do Paulo, sem o título do site antigo', () => {
    expect(data.name).toBe('Paulo Campos')
    expect(data.short_name).toBe('Paulo Campos')
    expect(data.description).toBe('Engenheiro de software. Serviços, nuvem e dispositivos.')
  })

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

  it('é gerado uma vez no build, como rota estática', () => {
    expect(dynamic).toBe('force-static')
  })

  it('não carrega screenshots, categorias nem idioma do site antigo', () => {
    expect(data).not.toHaveProperty('screenshots')
    expect(data).not.toHaveProperty('categories')
    expect(data).not.toHaveProperty('lang')
  })

  it('o manifest antigo saiu da public e o layout não o aponta à mão', () => {
    expect(existsSync('public/manifest.json')).toBe(false)
    expect(readFileSync('src/app/[locale]/layout.tsx', 'utf8')).not.toMatch(/\bmanifest:/)
  })
})
