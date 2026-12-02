import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../ui/cssRules'

const PATH = 'src/journal/post-parts.css'
const body = existsSync(PATH) ? cssBody(PATH) : () => ''
const journal = readFileSync('src/journal/journal.css', 'utf8')

describe('partes do post', () => {
  it('meta mono de apoio com a categoria no laranja legível', () => {
    expect(body('.post-meta')).toContain('font-family: var(--font-mono)')
    expect(body('.post-meta')).toContain('color: var(--text-2)')
    expect(body('.post-meta__lead')).toContain('color: var(--accent-text)')
  })

  it('figura listrada, imagem cobrindo e selo de vídeo em mono', () => {
    expect(body('.post-media')).toContain('repeating-linear-gradient(135deg')
    expect(body('.post-media__img')).toContain('object-fit: cover')
    expect(body('.post-media__mark')).toContain('font-family: var(--font-mono)')
  })

  it('autor com foto redonda de 32 px e nome em mono', () => {
    const photo = body('.post-author__photo')
    expect(photo).toContain('width: 32px')
    expect(photo).toContain('border-radius: var(--radius-full)')
    expect(body('.post-author__name')).toContain('font-weight: 700')
  })

  it('as regras saem do CSS da página e entram nos componentes que as usam', () => {
    expect(journal).not.toMatch(/^\.post-(meta|media|author)[\w-]* \{/m)
    for (const file of ['PostMeta', 'PostMedia', 'PostAuthor'])
      expect(readFileSync(`src/journal/${file}.tsx`, 'utf8')).toContain("import './post-parts.css'")
    expect(readFileSync('src/home/RecentPosts.tsx', 'utf8')).not.toContain('journal.css')
  })
})

describe('pausa do site no Journal', () => {
  it('usa o valor que o site grava, reduced, e nunca paused', () => {
    expect(journal).not.toContain('data-motion="paused"')
    expect(journal).toMatch(/html\[data-motion="reduced"\] \.post-card__link/)
  })
})
