import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { contrastRatio } from '@/lib/theme/contrast'
import { readTokens } from '@/lib/theme/parseTokens'
import { createJournal } from './posts'

const MINIMUM = 4.5

const journal = createJournal('src/features/journal/fixtures/codigo')

const paletteOf = (html: string, name: 'light' | 'dark') =>
  new Set([...html.matchAll(new RegExp(`--shiki-${name}:(#[0-9a-fA-F]{6})`, 'g'))].map((m) => m[1]))

const tooFaint = (colors: Set<string>, surface: string) =>
  [...colors]
    .map((color) => ({ color, ratio: Number(contrastRatio(color, surface).toFixed(2)) }))
    .filter(({ ratio }) => ratio < MINIMUM)

describe('contraste do código nos dois temas', () => {
  let html = ''
  const { light, dark } = readTokens()

  beforeAll(async () => {
    const post = await journal.getPost('pt', 'paleta')
    if (!post) throw new Error('fixture sem post')
    html = renderToString(createElement(post.Body))
  })

  it('o bloco de teste usa várias cores nas duas paletas', () => {
    expect(paletteOf(html, 'light').size).toBeGreaterThanOrEqual(5)
    expect(paletteOf(html, 'dark').size).toBeGreaterThanOrEqual(5)
  })

  it('no tema claro, todo token chega a 4,5:1 sobre a superfície do bloco', () => {
    expect(tooFaint(paletteOf(html, 'light'), light.surface)).toEqual([])
  })

  it('no tema escuro, todo token chega a 4,5:1 sobre a superfície do bloco', () => {
    expect(tooFaint(paletteOf(html, 'dark'), dark.surface)).toEqual([])
  })
})
