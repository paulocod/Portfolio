import { describe, expect, it } from 'vitest'
import { cssBody } from '../ui/cssRules'

const TABLET = '@media (min-width: 768px)'
const ONLY_TABLET = '@media (min-width: 768px) and (max-width: 1023.98px)'
const DESKTOP = '@media (min-width: 1024px)'

describe('Home entre 768 e 1024 px', () => {
  const posts = cssBody('src/home/home-posts.css')
  const trajectory = cssBody('src/home/home-trajectory.css')

  it('os posts recentes ficam em uma coluna no mobile e em duas a partir de 768 px', () => {
    expect(posts('.posts__list')).toContain('grid-template-columns: minmax(0, 1fr)')
    expect(posts('.posts__list', TABLET)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
  })

  it('a trajetória fica em duas colunas no tablet, sem a linha vertical que liga uma coluna só', () => {
    expect(trajectory('.trajectory__list', ONLY_TABLET)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    expect(trajectory('.trajectory__list', ONLY_TABLET)).toContain(
      'gap: var(--space-5) var(--space-4)',
    )
    expect(trajectory('.trajectory__line', ONLY_TABLET)).toContain('display: none')
    expect(trajectory('.trajectory__stop', ONLY_TABLET)).toContain('padding-bottom: 0')
  })

  it('a trajetória em linha, com uma coluna por parada, continua só a partir de 1024 px', () => {
    expect(trajectory('.trajectory__list', DESKTOP)).toContain(
      'grid-template-columns: repeat(var(--stops), minmax(0, 1fr))',
    )
  })
})
