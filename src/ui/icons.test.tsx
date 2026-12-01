import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PauseIcon, ThemeIcon } from './icons'

describe('ícones do desenho', () => {
  it('o ícone de tema é um círculo com a metade direita preenchida, decorativo', () => {
    const html = renderToString(<ThemeIcon />)
    expect(html).toContain('<circle cx="12" cy="12" r="8"')
    expect(html).toContain('d="M12 4a8 8 0 0 1 0 16z"')
    expect(html).toContain('aria-hidden="true"')
  })

  it('o ícone de pausa são duas barras cheias, decorativo', () => {
    const html = renderToString(<PauseIcon />)
    expect(html).toContain('x="6" y="5" width="4" height="14"')
    expect(html).toContain('x="14" y="5" width="4" height="14"')
    expect(html).toContain('aria-hidden="true"')
  })
})
