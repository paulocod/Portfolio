import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import { en, pt } from '../messages'
import AboutPage from './AboutPage'
import { STACK } from './stack'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <AboutPage />
    </NextIntlClientProvider>,
  )

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const stackSection = (html: string) =>
  /<section[^>]*aria-labelledby="stack-title"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''

describe('página Sobre em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Sobre mim", com a segunda palavra em contorno, e o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Sobre mim')
    expect(html).toContain('<span class="about-hero__outline">mim</span>')
    expect(visibleText(html)).toContain('02 — Sobre · 自己紹介')
    expect(html).toMatch(/<span lang="ja">自己紹介<\/span>/)
  })

  it('traz o apoio com os trechos de exemplo marcados e os três marcos', () => {
    expect(visibleText(html)).toContain('Comecei [AAAA] em [ÁREA]')
    const list =
      /<ul class="about-hero__milestones" aria-label="Marcos da carreira">([\s\S]*?)<\/ul>/.exec(
        html,
      )?.[1] ?? ''
    expect(spaced(list)).toBe('[AAAA] começo [AAAA] primeiro time [AAAA] tech lead')
  })

  it('são três planos, na ordem grid, formas e foto; grid e formas são decorativos', () => {
    expect(html).toMatch(/<div class="about-layers">/)
    const order = [...html.matchAll(/class="about-layer about-layer--(grid|shapes|photo)"/g)].map(
      (m) => m[1],
    )
    expect(order).toEqual(['grid', 'shapes', 'photo'])
    expect(html).toMatch(/about-layer--grid"[^>]*aria-hidden="true"/)
    expect(html).toMatch(/about-layer--shapes"[^>]*aria-hidden="true"/)
    expect(html).not.toMatch(/about-layer--photo"[^>]*aria-hidden/)
  })

  it('a foto ocupa o lugar da ilustração: sem arquivo, o plano mostra só o marcador decorativo', () => {
    expect(html).not.toContain('<circle')
    expect(html).not.toContain('<img')
    expect(html).toMatch(
      /<span class="about-photo__placeholder" aria-hidden="true">\[FOTO\]<\/span>/,
    )
  })

  it('com o arquivo da foto, o plano da frente traz a imagem com o alt do i18n', () => {
    const photo = { src: '/sobre.jpg', width: 680, height: 600 }
    const withPhoto = renderToString(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <AboutPage photo={photo} />
      </NextIntlClientProvider>,
    )
    const plane = /<div class="about-layer about-layer--photo"[\s\S]*?<\/div>/.exec(withPhoto)?.[0]
    expect(plane).toMatch(new RegExp(`<img[^>]*alt="${pt.About.Photo.Alt}"`))
    expect(plane).toMatch(/<img[^>]*sizes="[^"]*\d+px[^"]*"/)
    expect(withPhoto).not.toContain('about-photo__placeholder')
    const english = renderToString(
      <NextIntlClientProvider locale="en" messages={en}>
        <AboutPage photo={photo} />
      </NextIntlClientProvider>,
    )
    expect(english).toContain(`alt="${en.About.Photo.Alt}"`)
  })

  it('cada plano declara o seu fator de deslocamento: 10%, 25% e 40%', () => {
    const factors = [
      ...html.matchAll(/class="about-layer about-layer--[a-z]+" style="--plane-factor:([0-9.]+)"/g),
    ].map((m) => m[1])
    expect(factors).toEqual(['0.1', '0.25', '0.4'])
  })

  it('as partes têm h2 e são seções nomeadas, fora o cabeçalho', () => {
    expect(html.match(/<h2[\s>]/g)).toHaveLength(5)
    for (const id of [
      'areas-title',
      'stack-title',
      'philosophy-title',
      'interests-title',
      'method-title',
    ]) {
      expect(html).toMatch(new RegExp(`<section[^>]*aria-labelledby="${id}"`))
      expect(html).toContain(`id="${id}"`)
    }
  })

  it('"O que eu faço" vem logo depois do cabeçalho, com as cinco áreas numeradas em lista ordenada', () => {
    const section =
      /<section[^>]*aria-labelledby="areas-title"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''
    expect(html.indexOf('areas-title')).toBeGreaterThan(html.indexOf('about-hero'))
    expect(html.indexOf('areas-title')).toBeLessThan(html.indexOf('philosophy-title'))
    expect(visibleText(/<h2[\s\S]*?<\/h2>/.exec(section)?.[0] ?? '')).toBe('O que eu faço')
    expect(section).toMatch(/<ol class="about-areas">/)
    const areas = [...section.matchAll(/<li class="about-area">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(areas).toEqual([
      '01 Backend e APIs Serviços com contratos claros e bancos bem modelados.',
      '02 Arquitetura distribuída Fronteiras entre serviços, eventos e contratos que aguentam crescer.',
      '03 Nuvem e infraestrutura Infra como código, pipelines e observabilidade.',
      '04 IoT e dispositivos Do firmware ao backend: identidade, sincronização e atualização.',
      '05 Liderança técnica Revisão, planejamento e mentoria para o time entregar bem.',
    ])
    expect(section.match(/<span class="about-area__number" aria-hidden="true">/g)).toHaveLength(5)
    expect(section.match(/<h3 class="about-area__title">/g)).toHaveLength(5)
  })

  it('a stack vem depois das áreas, em grupos por categoria com título h3', () => {
    const section = stackSection(html)
    expect(html.indexOf('stack-title')).toBeGreaterThan(html.indexOf('areas-title'))
    expect(html.indexOf('stack-title')).toBeLessThan(html.indexOf('philosophy-title'))
    expect(visibleText(/<h2[\s\S]*?<\/h2>/.exec(section)?.[0] ?? '')).toBe('Stack')
    const groups = [...section.matchAll(/<h3 class="about-stack__group-title">([^<]*)<\/h3>/g)].map(
      (m) => m[1],
    )
    expect(groups).toEqual(
      STACK.map((group) => (pt.About.Stack.Groups as Record<string, string>)[group.key]),
    )
  })

  it('cada item da stack mostra o nível em palavra, sem nota, e liga os estudos de caso relacionados', () => {
    const section = stackSection(html)
    const items = [...section.matchAll(/<li class="about-stack__item">([\s\S]*?<\/ul>)<\/li>/g)]
    expect(items).toHaveLength(STACK.flatMap((group) => group.items).length)
    const levels = Object.values(pt.About.Stack.Levels)
    for (const [, item] of items) {
      const tag = /<span class="ui-tag">([^<]*)<\/span>/.exec(item)?.[1] ?? ''
      expect(levels).toContain(tag)
      expect(item).toMatch(/<a [^>]*href="\/pt\/projetos\/[a-z-]+"/)
    }
    expect(section).not.toMatch(/<(meter|progress)\b|\d\s*\/\s*\d|★|role="img"/)
    const typescript = items.find(([, item]) => item.includes('>TypeScript<'))?.[1] ?? ''
    expect(typescript).toMatch(
      /<ul class="about-stack__projects" aria-label="Projetos com TypeScript">/,
    )
    expect(typescript).toMatch(
      /<a class="about-stack__link" href="\/pt\/projetos\/plataforma-de-servicos">Plataforma de serviços<\/a>/,
    )
  })

  it('a legenda da stack lista os três níveis', () => {
    const legend =
      /<ul class="about-stack__levels" aria-label="Níveis">([\s\S]*?)<\/ul>/.exec(
        stackSection(html),
      )?.[1] ?? ''
    expect([...legend.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map((m) => m[1])).toEqual(
      Object.values(pt.About.Stack.Levels),
    )
  })

  it('o índice é uma nav com nome, com um link por âncora para cada seção, na ordem da página', () => {
    expect(html.match(/<nav[\s>]/g)).toHaveLength(1)
    const nav =
      /<nav class="about-nav" aria-label="Nesta página">[\s\S]*?<\/nav>/.exec(html)?.[0] ?? ''
    const links = [
      ...nav.matchAll(/<a class="about-nav__link" href="#([a-z-]+)"[^>]*>([^<]*)<\/a>/g),
    ]
    expect(links.map((m) => [m[1], m[2]])).toEqual([
      ['o-que-eu-faco', 'O que eu faço'],
      ['stack', 'Stack'],
      ['filosofia', 'Filosofia de engenharia'],
      ['interesses', 'Interesses técnicos'],
      ['como-trabalho', 'Como penso e trabalho'],
    ])
    const sectionIds = [...html.matchAll(/<section id="([a-z-]+)"/g)].map((m) => m[1])
    expect(sectionIds).toEqual(links.map((m) => m[1]))
  })

  it('a primeira seção vem marcada como atual no HTML do servidor, e só ela', () => {
    expect(html.match(/aria-current="location"/g)).toHaveLength(1)
    expect(html).toMatch(/href="#o-que-eu-faco" aria-current="location"/)
  })

  it('a filosofia tem quatro regras numeradas, em lista ordenada', () => {
    const items = [...html.matchAll(/<li class="about-rule">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(items).toHaveLength(4)
    expect(items[0]).toBe(
      '01 O simples primeiro A solução mais chata que resolve costuma ser a certa. Complexidade entra quando o dado pede.',
    )
    expect(html).toMatch(/<ol class="about-rules">/)
    expect(visibleText(html)).toContain('Quatro regras · texto de exemplo')
  })

  it('o número de cada regra e de cada passo é decorativo, porque a lista ordenada já numera', () => {
    expect(html.match(/<span class="about-rule__number" aria-hidden="true">/g)).toHaveLength(4)
    expect(html.match(/<span class="about-step__number" aria-hidden="true">/g)).toHaveLength(4)
  })

  it('uma lista com mais interesses que variações cai no contorno, sem classe indefinida', () => {
    const more = {
      ...pt,
      About: {
        ...pt.About,
        Interests: { ...pt.About.Interests, Items: [...pt.About.Interests.Items, 'Oitavo'] },
      },
    }
    const extra = renderToString(
      <NextIntlClientProvider locale="pt" messages={more}>
        <AboutPage />
      </NextIntlClientProvider>,
    )
    expect(extra).toContain('<li class="about-chip about-chip--outline">Oitavo</li>')
    expect(extra).not.toContain('undefined')
  })

  it('os interesses são sete chips, e o último é o tracejado', () => {
    const chips = [
      ...html.matchAll(/<li class="about-chip about-chip--([a-z]+)">([^<]*)<\/li>/g),
    ].map((m) => [m[1], m[2]])
    expect(chips).toEqual([
      ['outline', 'Sistemas distribuídos'],
      ['accent', 'Eventos e filas'],
      ['outline', 'Infra como código'],
      ['outline', 'Firmware e IoT'],
      ['light', 'IA no fluxo de trabalho'],
      ['outline', 'Self-hosting'],
      ['dashed', 'Hardware retrô'],
    ])
  })

  it('o método tem quatro passos numerados', () => {
    const steps = [...html.matchAll(/<li class="about-step">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(steps).toEqual([
      '01 Fecho o escopo Perguntas até o problema ficar pequeno e claro.',
      '02 Plano curto Aprovado antes de escrever código.',
      '03 Teste primeiro Um teste vermelho para cada critério de aceite.',
      '04 Revisão de fora Quem escreveu não revisa. Verde só com a saída do comando.',
    ])
  })

  it('não declara landmarks próprios nem links vazios', () => {
    for (const tag of ['<main', '<header', '<footer', 'href="#"']) expect(html).not.toContain(tag)
  })
})

describe('página Sobre em inglês', () => {
  const html = render('en')

  it('traduz', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('About me')
    const text = visibleText(html)
    expect(text).toContain('What I do')
    expect(html).toContain('<nav class="about-nav" aria-label="On this page">')
    expect(text).toContain('Distributed architecture')
    expect(html.match(/<li class="about-area">/g)).toHaveLength(5)
    expect(html).toContain('href="/en/projetos/plataforma-de-servicos">Services platform</a>')
    expect(html).toContain('aria-label="Projects with TypeScript"')
    expect(text).toContain('Engineering philosophy')
    expect(text).toContain('Technical interests')
    expect(text).toContain('How I think and work')
    expect(html.match(/<li class="about-chip/g)).toHaveLength(7)
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves e listas do mesmo tamanho', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.About)).toEqual(shape(en.About))
  })
})
