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

const ordered = (html: string, markers: string[]) => {
  const positions = markers.map((marker) => html.indexOf(marker))
  expect(positions.every((position) => position >= 0)).toBe(true)
  expect([...positions].sort((a, b) => a - b)).toEqual(positions)
}

describe('página de contato em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Vamos conversar?", em duas linhas, e o japonês marcado no sobretítulo', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const title = /<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? ''
    expect(visibleText(title)).toBe('Vamos conversar?')
    expect(title).toContain('<span>Vamos</span> <span>conversar?</span>')
    expect(visibleText(html)).toContain('06 — Contato · 連絡')
    expect(html).toMatch(/<span lang="ja">連絡<\/span>/)
  })

  it('segue a ordem do desenho: sobretítulo, título, e-mail, botões e status', () => {
    ordered(html, [
      'contact-hero__eyebrow',
      'contact-hero__title',
      'contact-hero__email',
      'contact-hero__actions',
      'contact-hero__status',
    ])
  })

  it('não tem formulário, ficha, lista de canais nem currículo', () => {
    for (const marker of [
      '<form',
      '<input',
      '<textarea',
      'contact-card',
      'contact-list',
      'contact-hero__lead',
      'contact-hero__sun',
      '/files/',
    ]) {
      expect(html).not.toContain(marker)
    }
  })

  it('o fundo pontilhado é decorativo', () => {
    expect(html).toMatch(/<div class="contact-hero__dots" aria-hidden="true">/)
  })

  it('o e-mail em destaque é link mailto no mesmo contexto, legível sem JavaScript', () => {
    const email = anchors(html).find((item) => item.attributes.includes('contact-hero__email'))
    expect(email?.href).toBe('mailto:paulo.campos.dev@gmail.com')
    expect(email?.text).toBe('paulo.campos.dev@gmail.com')
    expect(email?.attributes).not.toContain('target=')
    expect(html).toMatch(/<span id="contact-email">paulo\.campos\.dev@<wbr\/>gmail\.com<\/span>/)
  })

  it('LinkedIn e GitHub são botões fantasma que abrem em nova aba com rel seguro e aviso', () => {
    const links = anchors(html).filter((item) => item.attributes.includes('contact-hero__link'))
    expect(links.map((item) => item.text)).toEqual([
      'LinkedIn (abre em nova aba)',
      'GitHub (abre em nova aba)',
    ])
    expect(new URL(links[0].href).hostname).toBe('www.linkedin.com')
    expect(new URL(links[1].href).hostname).toBe('github.com')
    for (const link of links) {
      expect(link.attributes).toContain('class="ui-button ui-button--secondary contact-hero__link"')
      expect(link.attributes).toContain('target="_blank"')
      expect(link.attributes).toContain('rel="noopener noreferrer"')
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

  it('o status diz que está aberto a conversas e o prazo de resposta, com o ponto decorativo', () => {
    const status = /<p class="contact-hero__status">[\s\S]*?<\/p>/.exec(html)?.[0] ?? ''
    expect(visibleText(status)).toBe('Aberto a conversas · resposta em até 2 dias úteis')
    expect(status).toContain('<span class="contact-hero__dot" aria-hidden="true"></span>')
  })

  it('não declara landmarks próprios', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav']) expect(html).not.toContain(tag)
  })
})

describe('copiar e-mail', () => {
  const html = render('pt')
  const copy = /<span class="contact-copy">[\s\S]*?<\/output><\/span>/.exec(html)?.[0] ?? ''

  it('é o primeiro botão da fileira, do componente base, e não envia formulário', () => {
    ordered(html, ['contact-hero__actions', 'contact-copy', 'contact-hero__link'])
    expect(copy).toMatch(
      /<button type="button" class="ui-button ui-button--primary contact-copy__button"/,
    )
    expect(visibleText(/<button[\s\S]*?<\/button>/.exec(copy)?.[0] ?? '')).toBe('Copiar e-mail')
  })

  it('tem uma região viva educada, vazia até a cópia', () => {
    expect(copy).toMatch(/<output class="visually-hidden" aria-live="polite"><\/output>/)
  })

  it('copia o endereço do link em destaque e, se falhar, seleciona esse mesmo texto', () => {
    const page = readFileSync('src/contact/ContactPage.tsx', 'utf8')
    expect(page).toContain('targetId="contact-email"')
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

  it('a nova aba de cada canal vem do campo newTab de channels.ts', () => {
    expect(page).toContain('channel.newTab')
  })

  it('a variante do botão em cada estado vem da função pura do controlador', () => {
    expect(client).toContain('variant={feedbackVariant(view.state)}')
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

  it('traduz sobretítulo, título, botões e status', () => {
    const text = visibleText(html)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Shall we talk?')
    expect(text).toContain('06 — Contact · 連絡')
    expect(text).toContain('LinkedIn (opens in a new tab)')
    expect(text).toContain('Open to conversations · reply within 2 business days')
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(Object.keys(pt.Contact).sort()).toEqual(Object.keys(en.Contact).sort())
  })

  it('não sobram chaves da página antiga', () => {
    for (const key of [
      'Email',
      'Lead',
      'ListLabel',
      'Others',
      'Resume',
      'ResumePt',
      'ResumeEn',
      'CardTitle',
      'CardTag',
      'Reply',
    ]) {
      expect(Object.keys(pt.Contact)).not.toContain(key)
    }
  })
})
