import { readFileSync } from 'node:fs'
import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import ContactPage from './ContactPage'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ContactPage />
    </NextIntlClientProvider>,
  )

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: visibleText(content.replace(/></g, '> <')),
  }))

describe('página de contato em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Vamos conversar", com a segunda palavra em contorno, e o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Vamos conversar')
    expect(html).toContain('<span class="contact-hero__outline">conversar</span>')
    expect(visibleText(html)).toContain('06 — Contato · 連絡')
    expect(html).toMatch(/<span lang="ja">連絡<\/span>/)
  })

  it('não tem formulário nesta fase', () => {
    for (const tag of ['<form', '<input', '<textarea', '<select', 'type="submit"']) {
      expect(html).not.toContain(tag)
    }
  })

  it('o sol e o fundo pontilhado são decorativos', () => {
    expect(html).toMatch(
      /<svg[^>]*class="contact-hero__sun"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*class="contact-hero__sun"/,
    )
    expect(html).toMatch(/<div class="contact-hero__dots" aria-hidden="true">/)
  })

  it('lista os canais numa ul nomeada, com cinco linhas', () => {
    expect(html).toMatch(/<ul class="contact-list" aria-label="Canais de contato">/)
    expect(html.match(/<li class="contact-row/g)).toHaveLength(5)
  })

  it('e-mail é mailto, no mesmo contexto, com o nome "E-mail" e o endereço', () => {
    const email = anchors(html).find((item) => item.href.startsWith('mailto:'))
    expect(email?.text).toBe('E-mail paulo.campos.dev@gmail.com')
    expect(email?.attributes).not.toContain('target=')
  })

  it('LinkedIn e GitHub abrem em nova aba com rel seguro e avisam quem usa leitor de tela', () => {
    const links = anchors(html)
    const linkedin = links.find(
      (item) => item.attributes.includes('contact-row__link') && item.text.startsWith('LinkedIn'),
    )
    const github = links.find(
      (item) => item.attributes.includes('contact-row__link') && item.text.startsWith('GitHub'),
    )
    expect(new URL(linkedin?.href ?? '').hostname).toBe('www.linkedin.com')
    expect(new URL(github?.href ?? '').hostname).toBe('github.com')
    expect(linkedin?.text).toBe('LinkedIn /in/paulovcampos (abre em nova aba)')
    expect(github?.text).toBe('GitHub github.com/paulocod (abre em nova aba)')
    for (const link of [linkedin, github]) {
      expect(link?.attributes).toContain('target="_blank"')
      expect(link?.attributes).toContain('rel="noopener noreferrer"')
    }
  })

  it('todo link externo tem rel seguro, e nenhum link tem href vazio nem "#"', () => {
    for (const link of anchors(html)) {
      expect(link.href).not.toBe('')
      expect(link.href).not.toBe('#')
      if (link.href.startsWith('https://')) {
        expect(link.attributes).toContain('target="_blank"')
        expect(link.attributes).toContain('rel="noopener noreferrer"')
      }
    }
  })

  it('as outras redes são três links, cada um com nome e aviso de nova aba', () => {
    const names = anchors(html).filter((item) => item.attributes.includes('contact-row__chip'))
    expect(names.map((item) => item.text)).toEqual([
      'Medium ↗ (abre em nova aba)',
      'DEV ↗ (abre em nova aba)',
      'TabNews ↗ (abre em nova aba)',
    ])
  })

  it('o currículo tem os dois PDFs para baixar; o idioma do arquivo vai em hreflang e o do texto em lang', () => {
    const resumes = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(resumes.map((item) => item.href)).toEqual([
      '/files/desenvolvedor.pdf',
      '/files/software-engineer.pdf',
    ])
    expect(resumes[0].attributes).toMatch(/hreflang="pt"/i)
    expect(resumes[0].attributes).not.toMatch(/\slang=/)
    expect(resumes[1].attributes).toMatch(/hreflang="en"/i)
    expect(resumes[1].attributes).toMatch(/\slang="en"/)
    for (const resume of resumes) expect(resume.attributes).toContain('download=""')
  })

  it('o nome de cada PDF diz de que documento ele é, com "Currículo" escondido na frente', () => {
    const resumes = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(resumes.map((item) => item.text)).toEqual([
      'Currículo: PDF em português ↓',
      'Currículo: PDF in English ↓',
    ])
  })

  it('o rótulo de cada canal vem da mensagem do próprio canal', () => {
    const rows = [...html.matchAll(/<a class="contact-row__link"[^>]*>([\s\S]*?)<\/a>/g)].map(
      (m) => visibleText(m[1].replace(/></g, '> <')).split(' ')[0],
    )
    expect(rows).toEqual(['E-mail', 'LinkedIn', 'GitHub'])
  })

  it('a lista fica dentro do bloco de canais, depois do texto', () => {
    expect(html.indexOf('contact-hero__copy')).toBeLessThan(html.indexOf('contact-hero__channels'))
  })

  it('os rótulos das linhas são texto, na ordem do design', () => {
    const labels = [...html.matchAll(/<span class="contact-row__label">([^<]*)<\/span>/g)].map(
      (m) => m[1],
    )
    expect(labels).toEqual(['E-mail', 'LinkedIn', 'GitHub', 'Outras redes', 'Currículo'])
  })

  it('não declara landmarks próprios', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav']) expect(html).not.toContain(tag)
  })
})

describe('ficha de contato', () => {
  const html = render('pt')
  const card = /<div class="contact-card"[\s\S]*$/.exec(html)?.[0] ?? ''

  it('vem depois da lista de canais, com título e rótulo do desenho', () => {
    expect(html.indexOf('contact-hero__channels')).toBeLessThan(html.indexOf('contact-card'))
    expect(card).toMatch(
      /<h2 id="contact-card-title" class="contact-card__title">Escreva aqui<\/h2>/,
    )
    expect(card).toContain('<span class="contact-card__tag">Ficha de contato</span>')
  })

  it('mostra o e-mail em destaque como link mailto, legível sem JavaScript', () => {
    const email = anchors(card).find((item) => item.attributes.includes('contact-card__email'))
    expect(email?.href).toBe('mailto:paulo.campos.dev@gmail.com')
    expect(email?.text).toBe('paulo.campos.dev@gmail.com')
    expect(email?.attributes).not.toContain('target=')
    expect(card).toMatch(/<span id="contact-card-email">paulo\.campos\.dev@gmail\.com<\/span>/)
  })

  it('diz em quanto tempo responde', () => {
    expect(visibleText(card)).toContain('Resposta em até 2 dias úteis.')
  })

  it('em inglês traduz título, rótulo e prazo', () => {
    const text = visibleText(render('en'))
    expect(text).toContain('Write here')
    expect(text).toContain('Contact card')
    expect(text).toContain('Reply within 2 business days.')
  })
})

describe('copiar e-mail', () => {
  const html = render('pt')
  const copy = /<span class="contact-copy">[\s\S]*?<\/output><\/span>/.exec(html)?.[0] ?? ''

  it('é um botão do componente base, que não envia formulário, dentro da ficha', () => {
    expect(html.indexOf('contact-card')).toBeLessThan(html.indexOf('contact-copy'))
    expect(copy).toMatch(
      /<button type="button" class="ui-button ui-button--primary contact-copy__button"/,
    )
    expect(visibleText(/<button[\s\S]*?<\/button>/.exec(copy)?.[0] ?? '')).toBe('Copiar e-mail')
  })

  it('tem uma região viva educada, vazia até a cópia', () => {
    expect(copy).toMatch(/<output class="visually-hidden" aria-live="polite"><\/output>/)
  })

  it('o e-mail continua link mailto fora do botão, para funcionar sem JavaScript', () => {
    expect(html).toContain('href="mailto:paulo.campos.dev@gmail.com"')
    expect(copy).not.toContain('mailto:')
  })

  it('em inglês o rótulo é "Copy email"', () => {
    expect(render('en')).toMatch(/<button[^>]*contact-copy__button[^>]*>Copy email<\/button>/)
  })
})

describe('componentes', () => {
  const page = readFileSync('src/contact/ContactPage.tsx', 'utf8')
  const client = readFileSync('src/contact/CopyEmail.tsx', 'utf8')

  it('a página fica no servidor; só o botão de copiar é de cliente', () => {
    expect(page).not.toContain("'use client'")
    expect(client.startsWith("'use client'")).toBe(true)
  })

  it('o botão usa o Button da base e limpa o timer ao desmontar', () => {
    expect(client).toContain("from '../ui/Button'")
    expect(client).toMatch(/return \(\) => \{?\s*controller\.dispose\(\)/)
  })

  it('o texto de cada estado vem da função pura do controlador', () => {
    expect(client).toContain('feedbackText(view.state, labels, view.seq)')
    expect(client).not.toMatch(/idle:\s*labels\./)
  })

  it('os rótulos e avisos vêm das mensagens', () => {
    for (const key of ['Copy', 'Copied', 'CopyFailed', 'CopiedAnnounce', 'CopyFailedAnnounce']) {
      expect(page).toContain(`t('${key}')`)
    }
    expect(pt.Contact.Copied).toBe('Copiado ✓')
    expect(en.Contact.Copied).toBe('Copied ✓')
  })
})

describe('página de contato em inglês', () => {
  const html = render('en')

  it('traduz textos e rótulos', () => {
    const text = visibleText(html)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Let’s talk')
    expect(text).toContain('06 — Contact · 連絡')
    expect(text).toContain('Other networks')
    expect(text).toContain('Resume')
    expect(text).toContain('PDF in Portuguese ↓')
    expect(html).toMatch(/<ul class="contact-list" aria-label="Contact channels">/)
  })

  it('em inglês o PDF em português não leva lang="pt" no texto, só hreflang no arquivo', () => {
    const resumes = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(resumes[0].attributes).toMatch(/hreflang="pt"/i)
    expect(resumes[0].attributes).not.toMatch(/\slang=/)
    expect(resumes[0].text).toBe('Resume: PDF in Portuguese ↓')
    expect(resumes[1].attributes).toMatch(/\slang="en"/)
    expect(resumes[1].text).toBe('Resume: PDF in English ↓')
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(Object.keys(pt.Contact).sort()).toEqual(Object.keys(en.Contact).sort())
  })
})
