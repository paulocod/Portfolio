import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'
import { japaneseCharsIn, japaneseCharsOfSite, SUBSET_CHARS, SUBSET_FONT } from './notoSansJp'
import { woff2Codepoints } from './woff2Cmap'

const subsetChars = () => readFileSync(SUBSET_CHARS, 'utf8').trim()
const missingFrom = (chars: string, subset: string) =>
  [...chars].filter((char) => !subset.includes(char))

describe('subset da Noto Sans JP', () => {
  it('acha os rótulos em japonês do código', () => {
    const site = japaneseCharsOfSite()
    for (const label of ['表紙', '作品', '作品集', '自己紹介', '連絡', '経歴', '実験']) {
      expect(missingFrom(label, site), label).toEqual([])
    }
  })

  it('não conta como japonês a pontuação latina dos rótulos', () => {
    expect(japaneseCharsIn('01 — Home · 表紙')).toEqual(['表', '紙'])
  })

  it('todo caractere japonês do código está no subset', () => {
    expect(missingFrom(japaneseCharsOfSite(), subsetChars())).toEqual([])
  })

  it('todo caractere japonês das mensagens pt e en está no subset', () => {
    const text = JSON.stringify({ en, pt })
    expect(missingFrom(japaneseCharsIn(text).join(''), subsetChars())).toEqual([])
  })

  it('o subset tem só os caracteres que o código usa', () => {
    expect(subsetChars()).toBe(japaneseCharsOfSite())
  })

  it('o woff2 versionado cobre exatamente a lista de caracteres', () => {
    expect(existsSync(SUBSET_FONT)).toBe(true)
    const codepoints = woff2Codepoints(readFileSync(SUBSET_FONT))
    const mapped = String.fromCodePoint(...[...codepoints].sort((a, b) => a - b))
    expect(mapped).toBe([...subsetChars()].sort().join(''))
  })
})
