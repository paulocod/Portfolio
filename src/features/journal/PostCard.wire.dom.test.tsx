import { render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { getPosts } from '@/features/journal/lib/posts'
import { pt } from '@/messages'
import PostCard from './PostCard'
import PostFeature from './PostFeature'
import PostRow from './PostRow'

const base = getPosts('pt')[0]
const cover = { src: '/images/capa.png', width: 1600, height: 800, alt: 'Capa' }

const mount = (node: ReactNode) =>
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      {node}
    </NextIntlClientProvider>,
  ).container

const wire = (container: HTMLElement) => container.querySelector('[data-post-wire]')

describe('quadradinho com wireframe nos cartões', () => {
  it('o cartão com imagem mostra o wireframe, escondido do leitor de tela', () => {
    const square = wire(mount(<PostCard post={{ ...base, cover }} />))
    expect(square?.getAttribute('aria-hidden')).toBe('true')
    expect(square?.querySelector('svg')).not.toBeNull()
  })

  it('o cartão sem imagem também mostra o quadrado', () => {
    expect(
      wire(mount(<PostCard post={{ ...base, cover: undefined }} />))?.querySelector('svg'),
    ).not.toBeNull()
  })

  it('o destaque da grade mostra o quadrado com e sem imagem', () => {
    expect(wire(mount(<PostFeature post={{ ...base, cover }} />))).not.toBeNull()
    expect(wire(mount(<PostFeature post={{ ...base, cover: undefined }} />))).not.toBeNull()
  })

  it('a vista de lista não ganha o quadrado', () => {
    expect(wire(mount(<PostRow post={{ ...base, cover }} />))).toBeNull()
  })
})
