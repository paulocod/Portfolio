import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pagefindArgs, resolveSearchSource } from './searchSource.mjs'

let root

const post = (dir, locale, file = 'post.html') => {
  const folder = join(root, dir, locale, 'journal')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, file), '<html></html>')
}

const both = (dir, file) => {
  post(dir, 'pt', file)
  post(dir, 'en', file)
}

const APP = '.next/server/app'
const cache = (hash) => `.next/server/route-cache/APP_PAGE/${hash}/$`

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'search-source-'))
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('resolveSearchSource', () => {
  it('usa .next/server/app quando os posts dos dois idiomas estão lá', () => {
    both(APP)
    expect(resolveSearchSource(root)).toBe(join(root, APP))
  })

  it('usa o route-cache quando .next/server/app não tem os posts', () => {
    mkdirSync(join(root, APP, '[locale]'), { recursive: true })
    both(cache('abc123'))
    expect(resolveSearchSource(root)).toBe(join(root, cache('abc123')))
  })

  it('prefere .next/server/app quando as duas fontes têm os posts', () => {
    both(APP)
    both(cache('abc123'))
    expect(resolveSearchSource(root)).toBe(join(root, APP))
  })

  it('não conta pasta de journal sem nenhum html', () => {
    both(APP, 'post.rsc')
    both(cache('abc123'))
    expect(resolveSearchSource(root)).toBe(join(root, cache('abc123')))
  })

  it('exige os dois idiomas: só pt não basta', () => {
    post(APP, 'pt')
    both(cache('abc123'))
    expect(resolveSearchSource(root)).toBe(join(root, cache('abc123')))
  })

  it('entre dois hashes do route-cache, escolhe o mais recente', () => {
    both(cache('velho'))
    both(cache('novo'))
    const past = new Date('2026-01-01T00:00:00Z')
    utimesSync(join(root, cache('velho')), past, past)
    expect(resolveSearchSource(root)).toBe(join(root, cache('novo')))
  })

  it('ignora hash do route-cache sem posts', () => {
    mkdirSync(join(root, cache('vazio')), { recursive: true })
    both(cache('cheio'))
    expect(resolveSearchSource(root)).toBe(join(root, cache('cheio')))
  })

  it('sem nenhuma fonte, falha dizendo onde procurou', () => {
    expect(() => resolveSearchSource(root)).toThrow(/\.next\/server\/app/)
    expect(() => resolveSearchSource(root)).toThrow(/route-cache/)
  })
})

describe('pagefindArgs', () => {
  it('indexa só os posts dos dois idiomas e escreve em public/pagefind', () => {
    expect(pagefindArgs('/origem')).toEqual([
      '--site',
      '/origem',
      '--glob',
      '{pt,en}/journal/*.html',
      '--output-path',
      'public/pagefind',
    ])
  })
})
