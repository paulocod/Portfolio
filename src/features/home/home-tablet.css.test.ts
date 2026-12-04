import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssBody } from '../../components/ui/cssRules'

const PATH = 'src/features/home/home-trajectory.css'
const ONLY_TABLET = '@media (768px <= width < 1024px)'

describe('trajetória da Home entre 768 e 1024 px', () => {
  const trajectory = cssBody(PATH)

  it('fica em duas colunas, sem a linha vertical que liga uma coluna só', () => {
    expect(trajectory('.trajectory__list', ONLY_TABLET)).toContain(
      'grid-template-columns: repeat(2, minmax(0, 1fr))',
    )
    expect(trajectory('.trajectory__list', ONLY_TABLET)).toContain(
      'gap: var(--space-5) var(--space-4)',
    )
    expect(trajectory('.trajectory__line', ONLY_TABLET)).toContain('display: none')
    expect(trajectory('.trajectory__stop', ONLY_TABLET)).toContain('padding-bottom: 0')
  })

  it('a faixa termina onde começa a de 1024 px, sem fração de pixel sem regra', () => {
    expect(readFileSync(PATH, 'utf8')).not.toMatch(/max-width:\s*\d+\.\d+px/)
  })
})
