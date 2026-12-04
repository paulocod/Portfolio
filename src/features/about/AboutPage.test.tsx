import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { getStackByCategory, STACK, STACK_LEVELS } from '../../lib/content/stack'
import { en, pt } from '../../messages'
import AboutPage from './AboutPage'
import { stackHref } from './stackHref'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <AboutPage />
    </NextIntlClientProvider>,
  )

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const section = (html: string, title: string) =>
  new RegExp(`<section[^>]*aria-labelledby="${title}"[\\s\\S]*?</section>`).exec(html)?.[0] ?? ''

const titleOf = (html: string) => visibleText(/<h2[\s\S]*?<\/h2>/.exec(html)?.[0] ?? '')

describe('página Sobre em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Sobre mim", com a segunda palavra em contorno, e o 私 marcado como japonês', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Sobre mim')
    expect(html).toContain('<span class="about-hero__outline">mim</span>')
    expect(visibleText(html)).toContain('Sobre · 私')
    expect(html).toMatch(/<span lang="ja">私<\/span>/)
    expect(html).toMatch(/<span class="about-hero__dot" aria-hidden="true"><\/span>/)
  })

  it('traz a frase de apresentação e o texto curto, sem os marcos de carreira', () => {
    const lead = /<p class="about-hero__lead">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? ''
    expect(spaced(lead)).toBe(
      'Engenheiro de software com foco em backend, hoje liderando tecnicamente um time. [Duas frases sobre de onde você vem e o que gosta de resolver.]',
    )
    expect(lead).toContain('<span class="about-hero__more">')
    expect(html).not.toContain('about-hero__milestones')
  })

  it('à direita do texto, três planos na ordem grid, formas e foto; os dois primeiros são decorativos', () => {
    expect(html.indexOf('about-layers')).toBeGreaterThan(html.indexOf('about-hero__lead'))
    const order = [...html.matchAll(/class="about-layer about-layer--(grid|shapes|photo)"/g)].map(
      (m) => m[1],
    )
    expect(order).toEqual(['grid', 'shapes', 'photo'])
    expect(html).toMatch(/about-layer--grid"[^>]*aria-hidden="true"/)
    expect(html).toMatch(/about-layer--shapes"[^>]*aria-hidden="true"/)
    expect(html).not.toMatch(/about-layer--photo"[^>]*aria-hidden/)
    const factors = [
      ...html.matchAll(/class="about-layer about-layer--[a-z]+" style="--plane-factor:([0-9.]+)"/g),
    ].map((m) => m[1])
    expect(factors).toEqual(['0.1', '0.25', '0.4'])
  })

  it('sem arquivo, o plano da foto mostra só o marcador decorativo', () => {
    expect(html).not.toContain('<img')
    expect(html).toMatch(
      /<span class="about-photo__placeholder" aria-hidden="true">sua foto aqui<\/span>/,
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
    expect(withPhoto).not.toContain('about-photo__placeholder')
  })

  it('as seções, na ordem: O que eu faço, Stack, Filosofia de engenharia e Como penso e trabalho', () => {
    const ids = [...html.matchAll(/<section id="([a-z-]+)"[^>]*aria-labelledby="([a-z-]+)"/g)]
    expect(ids.map((m) => m[1])).toEqual(['o-que-eu-faco', 'stack', 'filosofia', 'como-penso'])
    expect(ids.map((m) => titleOf(section(html, m[2])))).toEqual([
      'O que eu faço',
      'Stack',
      'Filosofia de engenharia',
      'Como penso e trabalho',
    ])
    expect(html).not.toContain('Interesses técnicos')
    expect(html).not.toContain('about-chip')
  })

  it('o índice "Nesta página" liga cada seção pela âncora, com os nomes curtos do design', () => {
    expect(html.match(/<nav[\s>]/g)).toHaveLength(1)
    const nav =
      /<nav class="about-nav" aria-label="Nesta página">[\s\S]*?<\/nav>/.exec(html)?.[0] ?? ''
    const links = [
      ...nav.matchAll(/<a class="about-nav__link" href="#([a-z-]+)"[^>]*>([^<]*)<\/a>/g),
    ].map((m) => [m[1], m[2]])
    expect(links).toEqual([
      ['o-que-eu-faco', 'O que eu faço'],
      ['stack', 'Stack'],
      ['filosofia', 'Filosofia'],
      ['como-penso', 'Como penso'],
    ])
    expect(html.match(/aria-current="location"/g)).toHaveLength(1)
    expect(html).toMatch(/href="#o-que-eu-faco" aria-current="location"/)
  })

  it('"O que eu faço" tem cinco áreas numeradas, com título e frase, sem tags', () => {
    const areas = section(html, 'areas-title')
    expect(visibleText(areas)).not.toContain('5 áreas')
    const items = [...areas.matchAll(/<li class="about-area">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(items).toEqual([
      '01 Backend e APIs Serviços com contratos claros e bancos bem modelados.',
      '02 Arquitetura distribuída Fronteiras, eventos e contratos que aguentam crescer.',
      '03 Nuvem e infraestrutura Infra como código, pipelines e observabilidade.',
      '04 IoT e dispositivos Do firmware ao backend: identidade, sincronização e atualização.',
      '05 Liderança técnica Revisão, planejamento e mentoria para o time entregar bem.',
    ])
    expect(areas).not.toContain('ui-tag')
    expect(areas.match(/<span class="about-area__number" aria-hidden="true">/g)).toHaveLength(5)
  })

  it('a stack tem os 24 itens do modelo de conteúdo em quatro categorias, na ordem do modelo, sem a contagem no cabeçalho', () => {
    const stack = section(html, 'stack-title')
    expect(visibleText(stack)).not.toContain('24 itens')
    expect(visibleText(stack)).not.toContain('categorias')
    const groups = [...stack.matchAll(/<h3 class="about-stack__category">([^<]*)<\/h3>/g)].map(
      (m) => m[1],
    )
    expect(groups).toEqual([
      'Linguagens',
      'Dados e mensageria',
      'Nuvem e infra',
      'Frameworks e testes',
    ])
    const names = [...stack.matchAll(/<span class="about-stack__name">([^<]*)<\/span>/g)].map(
      (m) => m[1],
    )
    expect(names).toEqual(getStackByCategory().flatMap((group) => group.items.map((i) => i.name)))
    expect(names).toHaveLength(24)
  })

  it('cada item é um link para os projetos que o usam, e o nome acessível diz o nível e o destino', () => {
    const stack = section(html, 'stack-title')
    const links = [
      ...stack.matchAll(
        /<a class="about-stack__item about-stack__item--([a-z]+)" href="([^"]*)">([\s\S]*?)<\/a>/g,
      ),
    ]
    expect(links).toHaveLength(STACK.length)
    STACK.forEach((item, index) => {
      const [, level, href, inner] = links[index]
      expect(level).toBe(item.level)
      expect(href.replace(/&amp;/g, '&')).toBe(stackHref('pt', item.id))
      expect(visibleText(inner)).toBe(
        `${item.name}, ${pt.About.Stack.Levels[item.level]}. Projetos com ${item.name}`,
      )
      expect(inner).toMatch(/<span class="about-stack__dot" aria-hidden="true"><\/span>/)
    })
  })

  it('os cabeçalhos de seção não têm mais o texto pequeno à direita', () => {
    expect(html).not.toContain('about-block__meta')
  })

  it('a legenda dos níveis fica no cabeçalho, à direita do título, uma vez só', () => {
    const stack = section(html, 'stack-title')
    const head = /<div class="about-block__head">([\s\S]*?)<\/ul><\/div>/.exec(stack)?.[1] ?? ''
    expect(head).toMatch(/<h2 id="stack-title"[\s\S]*<\/h2><ul class="about-stack__legend"/)
    expect(stack.match(/about-stack__legend/g)).toHaveLength(1)
  })

  it('a legenda traz os três níveis e a frase de que cada item leva aos projetos', () => {
    const stack = section(html, 'stack-title')
    const legend =
      /<ul class="about-stack__legend" aria-label="Níveis">([\s\S]*?)<\/ul>/.exec(stack)?.[1] ?? ''
    const items = [
      ...legend.matchAll(
        /<li class="about-stack__level about-stack__level--([a-z]+)">([\s\S]*?)<\/li>/g,
      ),
    ]
    expect(items.map((m) => m[1])).toEqual([...STACK_LEVELS])
    expect(items.map((m) => visibleText(m[2]))).toEqual([
      'Uso todo dia',
      'Já usei em produção',
      'Estudando',
    ])
    expect(visibleText(stack)).toContain('Cada item leva aos projetos que o usam →')
  })

  it('a filosofia de engenharia continua com quatro regras numeradas', () => {
    const philosophy = section(html, 'philosophy-title')
    expect(visibleText(philosophy)).not.toContain('Quatro regras')
    const rules = [...philosophy.matchAll(/<li class="about-rule">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(rules).toHaveLength(4)
    expect(rules[0]).toBe(
      '01 O simples primeiro A solução mais chata que resolve costuma ser a certa. Complexidade entra quando o dado pede.',
    )
  })

  it('"Como penso e trabalho" tem quatro princípios só com o título', () => {
    const method = section(html, 'method-title')
    expect(visibleText(method)).not.toContain('4 princípios')
    const steps = [...method.matchAll(/<li class="about-step">([\s\S]*?)<\/li>/g)].map((m) =>
      spaced(m[1]),
    )
    expect(steps).toEqual([
      '01 Escopo fechado primeiro',
      '02 Teste antes do código',
      '03 Decisão escrita',
      '04 Revisão de fora',
    ])
    expect(method).not.toContain('about-step__text')
  })

  it('fecha com "Ver o que eu construí", "Projetos →" e "Falar comigo"', () => {
    const cta = section(html, 'cta-title')
    expect(titleOf(cta)).toBe('Ver o que eu construí')
    expect(cta).toMatch(/<a [^>]*href="\/pt\/projetos"[^>]*>Projetos →<\/a>/)
    expect(cta).toMatch(/<a [^>]*href="\/pt\/contato"[^>]*>Falar comigo<\/a>/)
    expect(cta).toContain('ui-button--primary')
    expect(cta).toContain('ui-button--secondary')
  })

  it('não declara landmarks próprios nem links vazios', () => {
    for (const tag of ['<main', '<header', '<footer', 'href="#"']) expect(html).not.toContain(tag)
  })
})

describe('página Sobre em inglês', () => {
  const html = render('en')

  it('traduz as seções, a stack e a chamada final', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('About me')
    const text = visibleText(html)
    for (const label of [
      'What I do',
      'Data and messaging',
      'Used in production',
      'Engineering philosophy',
      'How I think and work',
      'See what I built',
    ])
      expect(text).toContain(label)
    expect(html).toContain('<nav class="about-nav" aria-label="On this page">')
    expect(html).toContain(`href="${stackHref('en', 'kafka')}"`)
    expect(text).toContain('Kafka, Used in production. Projects with Kafka')
    expect(html).toMatch(/<a [^>]*href="\/en\/contato"[^>]*>Talk to me<\/a>/)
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

  it('há rótulo para cada categoria e cada nível do modelo de conteúdo', () => {
    for (const messages of [pt, en]) {
      expect(Object.keys(messages.About.Stack.Categories)).toEqual(
        getStackByCategory().map((group) => group.category),
      )
      expect(Object.keys(messages.About.Stack.Levels)).toEqual([...STACK_LEVELS])
    }
  })
})
