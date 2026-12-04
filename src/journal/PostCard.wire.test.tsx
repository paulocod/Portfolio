import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { pt } from '../messages'
import { cssBody } from '../ui/cssRules'
import PostCard from './PostCard'
import PostFeature from './PostFeature'
import PostRow from './PostRow'
import { getPosts } from './posts'

const base = getPosts('pt')[0]
const cover = { src: '/images/capa.png', width: 1600, height: 800, alt: 'Capa' }

const render = (node: React.ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale="pt" messages={pt}>
      {node}
    </NextIntlClientProvider>,
  )

const wireOf = (html: string) =>
  /<span class="post-card__wire" aria-hidden="true"><svg class="wireframe"/.test(html)

describe('quadradinho com wireframe no cartão da grade', () => {
  it('o cartão com imagem mostra o wireframe no quadrado, escondido do leitor de tela', () => {
    expect(wireOf(render(<PostCard post={{ ...base, cover }} />))).toBe(true)
  })

  it('o cartão sem imagem também mostra o quadrado, como os cartões de Projetos sem imagem', () => {
    expect(wireOf(render(<PostCard post={{ ...base, cover: undefined }} />))).toBe(true)
  })

  it('o destaque da grade mostra o quadrado com e sem imagem', () => {
    expect(wireOf(render(<PostFeature post={{ ...base, cover }} />))).toBe(true)
    expect(wireOf(render(<PostFeature post={{ ...base, cover: undefined }} />))).toBe(true)
  })

  it('a vista de lista não ganha o quadrado', () => {
    expect(render(<PostRow post={{ ...base, cover }} />)).not.toContain('post-card__wire')
  })

  it('o quadrado é o mesmo de 44 px dos cartões de Projetos, no canto superior direito da imagem', () => {
    const wire = cssBody('src/journal/journal.css')('.post-card__wire')
    for (const rule of [
      'position: absolute',
      'top: var(--space-3)',
      'right: var(--space-3)',
      'width: 44px',
      'height: 44px',
      'border: var(--bw) solid var(--divider)',
      'background: var(--bg)',
    ])
      expect(wire).toContain(rule)
    expect(cssBody('src/journal/journal.css')('.post-card__wire .wireframe')).toContain(
      'width: 28px',
    )
  })
})
