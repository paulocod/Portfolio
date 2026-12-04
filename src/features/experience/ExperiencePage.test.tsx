import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { getRoles, type Role } from '../../lib/content/roles'
import { en, pt } from '../../messages'
import ExperiencePage, { RoleItem } from './ExperiencePage'

const wrap = (locale: 'en' | 'pt', node: ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

const render = (locale: 'en' | 'pt') => wrap(locale, <ExperiencePage />)

const ROLE = /<li class="experience-role(?=[ "])/

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: spaced(content),
  }))

const roles = (html: string) => html.split(ROLE).slice(1)

describe('página Experiência em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Experiência", e a etiqueta com o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Experiência')
    expect(visibleText(html)).toContain('Experiência · 経歴')
    expect(html).toMatch(/<span lang="ja">経歴<\/span>/)
  })

  it('oferece um único currículo, o do idioma da página, com rótulo "Currículo ↓"', () => {
    const links = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(links).toHaveLength(1)
    expect(links[0].href).toBe('/files/desenvolvedor.pdf')
    expect(links[0].text).toBe('Currículo ↓')
    expect(links[0].attributes).toContain('download=""')
    expect(links[0].attributes).toMatch(/hreflang="pt"/i)
    expect(links[0].attributes).toContain('ui-button ui-button--primary')
  })

  it('lista todos os cargos do modelo, na ordem dele, numa ol nomeada', () => {
    const model = getRoles('pt')
    expect(html).toMatch(
      /<ol class="experience-roles" aria-label="Cargos, do mais recente ao mais antigo">/,
    )
    const items = roles(html)
    expect(model.length).toBe(4)
    expect(items).toHaveLength(model.length)
    items.forEach((item, index) => {
      expect(spaced(item)).toContain(model[index].company)
      expect(spaced(item)).toContain(model[index].title)
    })
  })

  it('cada cargo abre e fecha sem JavaScript, por details e summary, e só o atual começa aberto', () => {
    const items = roles(html)
    for (const item of items) {
      expect(item).toMatch(
        /<div class="experience-role__details"><details class="experience-role__disclosure"/,
      )
      expect(item).toMatch(
        /<summary class="experience-role__summary"><h2 class="experience-role__company"/,
      )
    }
    expect(items[0]).toMatch(/^ experience-role--current"/)
    expect(items[0]).toMatch(/<details class="experience-role__disclosure" open="">/)
    for (const item of items.slice(1)) {
      expect(item).not.toContain('experience-role--current')
      expect(item).not.toMatch(/<details[^>]*open/)
    }
  })

  it('o ano fica fora do details, à esquerda, e o cargo atual diz "até hoje"', () => {
    const [current, past] = roles(html)
    expect(current.indexOf('experience-role__when')).toBeLessThan(current.indexOf('<details'))
    expect(spaced(current)).toContain('[AAAA] até hoje [Empresa atual] Tech lead')
    expect(spaced(past)).toContain('[AAAA] [AAAA] — [AAAA] [Empresa] Engenheiro sênior')
  })

  it('o período vem da mensagem Period e o ano grande dos cargos passados não se repete para leitor de tela', () => {
    for (const messages of [pt, en]) {
      expect(messages.Experience.Period).toContain('{start}')
      expect(messages.Experience.Period).toContain('{end}')
    }
    const [current, ...past] = roles(html)
    expect(current).toContain('<span class="experience-role__year">[AAAA]</span>')
    for (const item of past) {
      expect(item).toContain('<span class="experience-role__year" aria-hidden="true">[AAAA]</span>')
      expect(item).toContain(
        '<span class="experience-role__period"><span class="experience-role__period-start">[AAAA] — </span>[AAAA]</span>',
      )
    }
  })

  it('o ponto, o traço da linha do tempo e o sinal de abrir são decorativos', () => {
    expect(html).toContain('<span class="experience-timeline__rail" aria-hidden="true"></span>')
    expect(html).toContain('<span class="experience-timeline__fill" aria-hidden="true"></span>')
    expect(
      html.match(/<span class="experience-role__dot" aria-hidden="true"><\/span>/g),
    ).toHaveLength(4)
    expect(
      html.match(/<span class="experience-role__toggle" aria-hidden="true"><\/span>/g),
    ).toHaveLength(4)
  })

  it('abre com responsabilidades, contribuições e stack em tags, sem métricas', () => {
    const [first] = roles(html)
    expect(spaced(first)).toContain(
      'Responsabilidades [Responsabilidade de exemplo, em uma linha.] [Responsabilidade de exemplo, em uma linha.]',
    )
    expect(spaced(first)).toContain(
      'Contribuições [Parágrafo de exemplo sobre o que você mudou no time e no produto.]',
    )
    expect(first.match(/<h3 class="experience-role__label"/g)).toHaveLength(2)
    expect(spaced(html)).not.toContain('Resultados')
    expect(html).not.toContain('metric')
  })

  it('a stack mistura itens conhecidos e soltos, todos como tag, sem link nem nível', () => {
    const [first, second] = roles(html)
    const tags = (item: string) =>
      [...item.matchAll(/<li><span class="ui-tag">([^<]*)<\/span><\/li>/g)].map((m) => m[1])
    expect(tags(first)).toEqual(['Kotlin', 'Kafka', 'AWS'])
    expect(tags(second)).toEqual(['Node.js', 'PostgreSQL', 'Redis', 'Docker'])
    expect(first).not.toMatch(/<a\b/)
    for (const level of ['daily', 'production', 'learning']) expect(html).not.toContain(level)
  })

  it('sem imagem no cargo, não desenha figura', () => {
    expect(html).not.toContain('<figure')
    expect(html).not.toContain('<img')
  })

  it('não declara landmarks próprios nem links vazios', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav', 'href="#"'])
      expect(html).not.toContain(tag)
  })
})

describe('página Experiência em inglês', () => {
  const html = render('en')

  it('traduz título, lista e período atual, e troca o arquivo e o rótulo do currículo', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Experience')
    expect(visibleText(html)).toContain('Experience · 経歴')
    const links = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(links.map((item) => [item.href, item.text])).toEqual([
      ['/files/software-engineer.pdf', 'Resume ↓'],
    ])
    expect(links[0].attributes).toMatch(/hreflang="en"/i)
    expect(html).toMatch(
      /<ol class="experience-roles" aria-label="Roles, from most recent to oldest">/,
    )
    expect(spaced(roles(html)[0])).toContain('[AAAA] to date [Current company] Tech lead')
    expect(spaced(html)).toContain('Responsibilities')
    expect(spaced(html)).toContain('Senior engineer')
  })
})

describe('cargo com imagem', () => {
  it('mostra a imagem com o texto alternativo do idioma', () => {
    const role: Role = {
      ...getRoles('pt')[1],
      image: {
        src: '/imgs/cargo.png',
        width: 1600,
        height: 1000,
        alt: 'Painel do serviço',
      },
    }
    const html = wrap('pt', <RoleItem role={role} />)
    expect(html).toContain('<figure class="experience-role__figure">')
    expect(html).toMatch(/<img[^>]*alt="Painel do serviço"/)
    expect(html).toContain('experience-role__body experience-role__body--with-image')
  })
})

describe('mensagens', () => {
  it('não sobram chaves da página antiga', () => {
    for (const messages of [pt, en])
      for (const key of ['ResumePt', 'ResumeEn', 'Results', 'Jobs', 'ResumeLabel'])
        expect(Object.keys(messages.Experience)).not.toContain(key)
  })

  it('pt e en têm as mesmas chaves', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.Experience)).toEqual(shape(en.Experience))
  })
})

describe('botão do currículo', () => {
  it('usa o mesmo botão magnético do "Ver projetos" da Home', () => {
    const html = render('pt')
    expect(html).toMatch(
      /<span class="magnetic"><span class="magnetic__inner"><a class="[^"]*experience-hero__resume"/,
    )
  })
})
