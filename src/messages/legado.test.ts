import { describe, expect, it } from 'vitest'
import { messages } from '.'
import en from './en.json'
import pt from './pt.json'

describe('igualdade com os arquivos antigos', () => {
  it.each([
    ['pt', pt],
    ['en', en],
  ] as const)('%s juntado é igual ao JSON antigo, na mesma ordem', (locale, legacy) => {
    expect(messages[locale]).toEqual(legacy)
    expect(JSON.stringify(messages[locale])).toBe(JSON.stringify(legacy))
  })
})
