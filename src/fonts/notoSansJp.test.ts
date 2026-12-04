import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'
import {
  escapedJapaneseIn,
  escapedJapaneseOfSite,
  japaneseCharsIn,
  japaneseCharsOfSite,
  SITE_ROOTS,
  SUBSET_CHARS,
  SUBSET_FONT,
} from './notoSansJp'
import { woff2Codepoints } from './woff2Cmap'

const subsetChars = () => readFileSync(SUBSET_CHARS, 'utf8').trim()
const missingFrom = (chars: string, subset: string) =>
  [...chars].filter((char) => !subset.includes(char))

describe('subset da Noto Sans JP', () => {
  it('acha os rótulos em japonês do código', () => {
    const site = japaneseCharsOfSite(SITE_ROOTS)
    for (const label of ['表紙', '作品', '作品集', '私', '連絡', '経歴', '記事']) {
      expect(missingFrom(label, site), label).toEqual([])
    }
  })

  it('não conta como japonês a pontuação latina dos rótulos', () => {
    expect(japaneseCharsIn('01 — Home · 表紙')).toEqual(['表', '紙'])
  })

  it('acha kanji e kana escritos como escape ou entidade, e ignora o resto', () => {
    const text = String.raw`a \u8868 \u{7D19} &#x4F5C; &#21697; \u00B7 &#183; \u3000 \u{1F600}`
    expect(escapedJapaneseIn(text)).toEqual(['\\u8868', '\\u{7D19}', '&#x4F5C;', '&#21697;'])
  })

  it('nenhum rótulo em japonês fica escondido em escape ou entidade, fora da varredura do subset', () => {
    expect(escapedJapaneseOfSite(SITE_ROOTS)).toEqual([])
  })

  it('varre src e content', () => {
    expect(SITE_ROOTS).toEqual(['src', 'content'])
  })

  it('um MDX com caractere japonês fora do subset é visto pela varredura e reprova a cobertura', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fonte-jp-'))
    try {
      mkdirSync(join(dir, 'journal'))
      writeFileSync(join(dir, 'journal', 'novo.pt.mdx'), '# Título\n\nO gato é 猫.\n')

      const found = japaneseCharsOfSite([dir])

      expect(found).toBe('猫')
      expect(missingFrom(found, subsetChars())).toEqual(['猫'])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('um escape japonês dentro de content também é apontado', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fonte-jp-'))
    try {
      writeFileSync(join(dir, 'novo.pt.mdx'), 'O gato é &#x732B;.\n')

      expect(escapedJapaneseOfSite([dir])).toEqual([`${join(dir, 'novo.pt.mdx')}: &#x732B;`])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('todo caractere japonês do código está no subset', () => {
    expect(missingFrom(japaneseCharsOfSite(SITE_ROOTS), subsetChars())).toEqual([])
  })

  it('todo caractere japonês das mensagens pt e en está no subset', () => {
    const text = JSON.stringify({ en, pt })
    expect(missingFrom(japaneseCharsIn(text).join(''), subsetChars())).toEqual([])
  })

  it('o subset tem só os caracteres que o código usa', () => {
    expect(subsetChars()).toBe(japaneseCharsOfSite(SITE_ROOTS))
  })

  it('o woff2 versionado cobre exatamente a lista de caracteres', () => {
    expect(existsSync(SUBSET_FONT)).toBe(true)
    const codepoints = woff2Codepoints(readFileSync(SUBSET_FONT))
    const mapped = String.fromCodePoint(...[...codepoints].sort((a, b) => a - b))
    expect(mapped).toBe([...subsetChars()].sort().join(''))
  })
})
