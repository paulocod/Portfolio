import { describe, expect, it } from 'vitest'
import { readTokens } from '../../styles/parseTokens'
import { readSceneColors } from './sceneColors'

const { base } = readTokens()

const fromTokens = {
  getPropertyValue: (name: string) => ` ${base[name.replace(/^--/, '')] ?? ''} `,
}

describe('readSceneColors', () => {
  const colors = readSceneColors(fromTokens)

  it('lê os três tons de cada material, sem espaços sobrando', () => {
    expect(colors.tones.graphite).toEqual({
      top: base['iso-graphite-top'],
      left: base['iso-graphite-left'],
      right: base['iso-graphite-right'],
    })
    expect(colors.tones.orange.top).toBe(base['iso-orange-top'])
    expect(colors.tones.offwhite.right).toBe(base['iso-offwhite-right'])
  })

  it('lê a plataforma, o traço, a tinta, o sol, a tela e as linhas do monitor', () => {
    expect(colors.platform).toEqual({
      top: base['iso-platform-top'],
      left: base['iso-platform-left'],
      right: base['iso-platform-right'],
    })
    expect(colors.platformStroke).toBe(base['iso-platform-stroke'])
    expect(colors.ink).toBe(base['iso-ink'])
    expect(colors.sun).toBe(base['iso-sun'])
    expect(colors.screen).toBe(base['iso-screen'])
    expect(colors.screenLineOn).toBe(base['iso-screen-line-on'])
    expect(colors.screenLineOff).toBe(base['iso-screen-line-off'])
  })

  it('pede cada token pelo nome com dois hifens', () => {
    const asked: string[] = []
    readSceneColors({
      getPropertyValue: (name) => {
        asked.push(name)
        return '#000000'
      },
    })
    expect(asked).toContain('--iso-sun')
    expect(asked).toContain('--iso-graphite-top')
    expect(asked.every((name) => name.startsWith('--iso-'))).toBe(true)
    expect(new Set(asked).size).toBe(asked.length)
  })

  it('um token ausente falha alto, dizendo qual é', () => {
    expect(() =>
      readSceneColors({ getPropertyValue: (name) => (name === '--iso-sun' ? '' : '#000000') }),
    ).toThrow('--iso-sun')
  })

  it('cobre exatamente os tokens da cena, nem mais nem menos', () => {
    const asked = new Set<string>()
    readSceneColors({
      getPropertyValue: (name) => {
        asked.add(name.replace(/^--/, ''))
        return '#000000'
      },
    })
    const declared = Object.keys(base).filter((name) => name.startsWith('iso-'))
    expect([...asked].sort()).toEqual(declared.sort())
  })
})
