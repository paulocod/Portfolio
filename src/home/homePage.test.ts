import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../messages/en.json'
import pt from '../messages/pt.json'

const page = readFileSync('src/app/[locale]/page.tsx', 'utf8')
const client = readFileSync('src/components/HomeClient.tsx', 'utf8')
const literals = readFileSync('src/styles/noLiterals.test.ts', 'utf8')

describe('página inicial', () => {
  it('abre com o hero novo, antes das seções', () => {
    expect(page).toContain("from '@/home/Hero'")
    expect(page.indexOf('<Hero />')).toBeGreaterThan(-1)
    expect(page.indexOf('<Hero />')).toBeLessThan(page.indexOf('<HomeClient />'))
  })

  it('o hero é renderizado no servidor: a página não é de cliente', () => {
    expect(page).not.toContain("'use client'")
  })

  it('o HomeSection antigo saiu da composição e do repositório', () => {
    expect(client).not.toContain('HomeSection')
    expect(existsSync('src/components/sections/HomeSection.tsx')).toBe(false)
  })

  it('a lista de legado do teste de literais não cita mais o HomeSection', () => {
    expect(literals).not.toContain('HomeSection')
  })

  it('as mensagens do hero antigo foram removidas dos dois idiomas', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.InfoText).filter((key) => key.startsWith('HomeSectionText'))
      expect(keys).toEqual([])
    }
  })

  it('as outras seções antigas continuam na página', () => {
    for (const name of ['AboutSection', 'SkillsSection', 'Projects', 'ContactSection']) {
      expect(client).toContain(name)
    }
  })
})
