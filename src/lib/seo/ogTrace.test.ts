import { describe, expect, it } from 'vitest'
import config from '../../../next.config.ts'

const ROUTES = ['/[locale]/opengraph-image', '/[locale]/journal/[slug]/opengraph-image']

describe('arquivos lidos pelas rotas de imagem no build da Vercel', () => {
  it.each(ROUTES)('%s leva as fontes da imagem e os tokens no trace', (route) => {
    expect(config.outputFileTracingIncludes?.[route]).toEqual(
      expect.arrayContaining(['./src/lib/fonts/og/**/*', './src/styles/tokens.css']),
    )
  })

  it('o conteúdo do Journal continua no trace de todas as rotas', () => {
    expect(config.outputFileTracingIncludes?.['/**']).toEqual(['./content/journal/**/*'])
  })

  it('a imagem padrão só existe para os idiomas gerados no build', async () => {
    const route = await import('../../app/[locale]/opengraph-image')
    expect(route.dynamicParams).toBe(false)
  })
})
