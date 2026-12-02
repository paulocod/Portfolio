import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { en, pt } from '../messages'

const page = readFileSync('src/app/[locale]/page.tsx', 'utf8')
const literals = readFileSync('src/styles/noLiterals.test.ts', 'utf8')

describe('página inicial', () => {
  it('abre com o hero novo, antes das seções', () => {
    expect(page).toContain("from '@/home/Hero'")
    expect(page.indexOf('<Hero />')).toBeGreaterThan(-1)
    expect(page.indexOf('<Hero />')).toBeLessThan(page.indexOf('<HomeSections />'))
  })

  it('o hero é renderizado no servidor: a página não é de cliente', () => {
    expect(page).not.toContain("'use client'")
  })

  it('o HomeClient e o HomeSection antigos saíram da composição e do repositório', () => {
    expect(existsSync('src/components/HomeClient.tsx')).toBe(false)
    expect(page).not.toContain('HomeClient')
    expect(existsSync('src/components/sections/HomeSection.tsx')).toBe(false)
  })

  it('a lista de legado do teste de literais não cita mais o HomeSection', () => {
    expect(literals).not.toContain('HomeSection')
  })

  it('as seções antigas de Sobre, Habilidades e Contato saíram do repositório e da lista de legado', () => {
    for (const name of ['AboutSection', 'SkillsSection', 'ContactSection']) {
      expect(existsSync(`src/components/sections/${name}.tsx`)).toBe(false)
      expect(literals).not.toContain(name)
    }
    expect(existsSync('src/data/contactButtons.ts')).toBe(false)
  })

  it('a lista de habilidades antiga e os ícones dela saíram do repositório', () => {
    expect(existsSync('src/data/skills.ts')).toBe(false)
    expect(existsSync('public/icons')).toBe(false)
  })

  it('as mensagens das seções antigas foram removidas dos dois idiomas', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.InfoText).filter((key) =>
        /^(?:AboutSection|SkillsSection|FooterSection)/.test(key),
      )
      expect(keys).toEqual([])
    }
  })

  it('as mensagens do hero antigo foram removidas dos dois idiomas', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.InfoText).filter((key) => key.startsWith('HomeSectionText'))
      expect(keys).toEqual([])
    }
  })

  it('as seções novas vêm depois do hero, no servidor', () => {
    expect(page).toContain("from '@/home/HomeSections'")
  })
})
