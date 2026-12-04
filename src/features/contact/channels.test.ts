import { describe, expect, it } from 'vitest'
import { footerLinks } from '../../components/layout/footerLinks'
import { contactLinks } from '../../lib/content/contactLinks'
import { channels, displayFor, otherNetworks, withData } from './channels'

describe('canais', () => {
  it('são e-mail, LinkedIn e GitHub, nesta ordem, com os endereços do módulo de contato', () => {
    expect(channels.map((item) => item.key)).toEqual(['email', 'linkedin', 'github'])
    expect(channels.map((item) => item.href)).toEqual([
      footerLinks.email,
      footerLinks.linkedin,
      footerLinks.github,
    ])
  })

  it('só LinkedIn e GitHub têm rótulo, porque o e-mail aparece pelo endereço', () => {
    expect(channels.map((item) => ('label' in item ? item.label : null))).toEqual([
      null,
      'Linkedin',
      'Github',
    ])
  })

  it('só o e-mail abre no mesmo contexto; os outros abrem em nova aba', () => {
    expect(channels.map((item) => item.newTab)).toEqual([false, true, true])
  })

  it('as outras redes são Medium, DEV e TabNews, com os endereços do módulo', () => {
    expect(otherNetworks.map((item) => item.name)).toEqual(['Medium', 'DEV', 'TabNews'])
    expect(otherNetworks.map((item) => item.href)).toEqual([
      contactLinks.medium,
      contactLinks.devto,
      contactLinks.tabnews,
    ])
    expect(otherNetworks.every((item) => item.href.startsWith('https://'))).toBe(true)
  })
})

describe('displayFor', () => {
  it('mostra o e-mail sem o mailto', () => {
    expect(displayFor('mailto:a@b.dev')).toBe('a@b.dev')
  })

  it('mostra o link pelo domínio e o caminho, sem www nem barra no fim', () => {
    expect(displayFor('https://www.github.com/fulano/')).toBe('github.com/fulano')
  })
})

describe('withData', () => {
  it('tira o canal sem endereço, para a linha não aparecer', () => {
    expect(withData([{ href: 'mailto:a@b.dev' }, { href: '' }, { href: '  ' }])).toEqual([
      { href: 'mailto:a@b.dev' },
    ])
  })
})
