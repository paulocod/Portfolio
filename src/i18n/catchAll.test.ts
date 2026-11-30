import { describe, expect, it } from 'vitest'
import CatchAll from '../app/[locale]/[...rest]/page'

describe('rota inexistente com idioma válido', () => {
  it('responde 404 para a página traduzida do idioma', () => {
    let error: { digest?: string } | undefined
    try {
      CatchAll()
    } catch (caught) {
      error = caught as { digest?: string }
    }
    expect(error?.digest).toContain('404')
  })
})
