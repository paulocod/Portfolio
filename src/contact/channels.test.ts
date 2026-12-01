import { describe, expect, it } from 'vitest'
import { contactLinks } from '../data/contactLinks'
import { footerLinks } from '../layout/footerLinks'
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

  it('só trata como LinkedIn o domínio linkedin.com e os seus subdomínios, não um host parecido', () => {
    expect(displayFor('https://linkedin.com/in/a')).toBe('/in/a')
    expect(displayFor('https://br.linkedin.com/in/a')).toBe('/in/a')
    expect(displayFor('https://evil-linkedin.com/in/a')).toBe('evil-linkedin.com/in/a')
    expect(displayFor('https://linkedin.com.evil.dev/in/a')).toBe('linkedin.com.evil.dev/in/a')
  })

  it('mostra o LinkedIn pelo caminho e o GitHub pelo domínio e o caminho, sem barra no fim', () => {
    expect(displayFor('https://www.linkedin.com/in/fulano/')).toBe('/in/fulano')
    expect(displayFor('https://github.com/fulano')).toBe('github.com/fulano')
  })
})

describe('withData', () => {
  it('tira o canal sem endereço, para a linha não aparecer', () => {
    expect(withData([{ href: 'mailto:a@b.dev' }, { href: '' }, { href: '  ' }])).toEqual([
      { href: 'mailto:a@b.dev' },
    ])
  })
})
