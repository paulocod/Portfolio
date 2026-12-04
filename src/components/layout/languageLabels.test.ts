import { describe, expect, it } from 'vitest'
import en from '../../messages/en/Layout.json'
import pt from '../../messages/pt/Layout.json'

const messages = { pt, en }

describe.each(Object.entries(messages))(
  'nome acessível do seletor de idioma em %s',
  (_, layout) => {
    it.each([
      ['PT', layout.LanguagePt],
      ['EN', layout.LanguageEn],
    ])('o nome de %s começa pelo texto visível, seguido de vírgula', (code, label) => {
      expect(label.startsWith(`${code}, `)).toBe(true)
      expect(label).not.toMatch(/[()]/)
    })
  },
)
