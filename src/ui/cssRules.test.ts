import { describe, expect, it } from 'vitest'
import { rulesOf } from './cssRules'

describe('leitura das regras de CSS', () => {
  const css = `
.a,
.b:not(:disabled, [aria-disabled="true"]) {
  color: var(--text);
}

@media (pointer: coarse) {
  .a {
    min-height: 44px;
  }
}

.c {
  color: var(--bg);
}
`

  it('separa os seletores sem quebrar a vírgula de dentro do :not', () => {
    expect(rulesOf(css)[0].selectors).toEqual(['.a', '.b:not(:disabled, [aria-disabled="true"])'])
  })

  it('marca a media query de cada regra e sai dela no fechamento', () => {
    expect(rulesOf(css).map((rule) => rule.media)).toEqual([null, '@media (pointer: coarse)', null])
  })
})
