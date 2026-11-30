import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import CasePage from './CasePage'

const render = (locale: 'en' | 'pt', slug = 'plataforma-de-servicos') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <CasePage slug={slug} />
    </NextIntlClientProvider>,
  )

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

describe('estudo de caso em português', () => {
  const html = render('pt')

  it('tem um h1 só, com o título do projeto, e volta para a lista', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Plataforma de serviços')
    expect(html).toMatch(/<a[^>]*href="\/pt\/projetos"[^>]*>[\s\S]*?Projetos<\/a>/)
    expect(spaced(html)).toContain('[01] · [AAAA]')
  })

  it('o título está no HTML do servidor, em texto, para o fallback e a busca', () => {
    expect(html).toMatch(/<h1[^>]*class="case-hero__title"[^>]*>Plataforma de serviços<\/h1>/)
  })

  it('traz a ficha com papel, período, stack e links, como lista de definição', () => {
    const meta = /<dl class="case-meta">([\s\S]*?)<\/dl>/.exec(html)?.[1] ?? ''
    expect(meta.match(/<dt>/g)).toHaveLength(4)
    expect(spaced(meta)).toBe(
      'Papel Tech lead e autor Período [AAAA] — [AAAA] Stack TypeScript · Postgres · AWS Links Código ↗ · Demonstração ↗',
    )
  })

  it('o corpo fica num invólucro de largura total, que pinta o fundo do tema, com o contêiner dentro', () => {
    expect(html).toMatch(/<div class="case-shell"><div class="page-container case-body">/)
  })

  it('o índice lateral lista as oito partes com âncoras', () => {
    const nav = /<nav class="case-nav"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ''
    const links = [...nav.matchAll(/<a[^>]*href="#([a-z-]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    expect(links.map((item) => item[1])).toEqual([
      'contexto',
      'arquitetura',
      'stack',
      'decisoes',
      'trade-offs',
      'desafios',
      'resultados',
      'links',
    ])
    expect(links.map((item) => visibleText(item[2]))).toEqual([
      '01 Contexto',
      '02 Arquitetura',
      '03 Stack',
      '04 Decisões',
      '05 Trade-offs',
      '06 Desafios',
      '07 Resultados',
      '08 Links',
    ])
    expect(html).toMatch(/<nav class="case-nav" aria-label="Neste caso"/)
  })

  it('cada parte existe com o mesmo id do índice, nomeada pelo seu h2', () => {
    for (const id of [
      'contexto',
      'arquitetura',
      'stack',
      'decisoes',
      'trade-offs',
      'desafios',
      'resultados',
      'links',
    ]) {
      expect(html).toMatch(new RegExp(`<section id="${id}"[^>]*aria-labelledby="${id}-title"`))
      expect(html).toContain(`id="${id}-title"`)
    }
    expect(html.match(/<h2[\s>]/g)).toHaveLength(8)
  })

  it('as cinco partes que abrem são botões com aria-expanded e aria-controls, abertas no servidor', () => {
    const buttons = [...html.matchAll(/<button\b([^>]*)>/g)].map((m) => m[1])
    expect(buttons).toHaveLength(5)
    for (const attributes of buttons) {
      expect(attributes).toContain('type="button"')
      expect(attributes).toContain('aria-expanded="true"')
      expect(attributes).toMatch(/aria-controls="[a-z-]+-panel"/)
    }
    expect(html).not.toMatch(/<div[^>]*id="[a-z-]+-panel"[^>]*hidden/)
    for (const id of ['contexto', 'arquitetura', 'decisoes', 'desafios', 'resultados']) {
      expect(html).toContain(`id="${id}-panel"`)
    }
  })

  it('stack, trade-offs e links não abrem nem fecham', () => {
    for (const id of ['stack', 'trade-offs', 'links']) {
      const section = new RegExp(`<section id="${id}"[\\s\\S]*?</section>`).exec(html)?.[0] ?? ''
      expect(section).not.toContain('<button')
    }
  })

  it('o diagrama tem texto alternativo e legenda, nas duas versões', () => {
    expect(html.match(/<div role="img" class="case-diagram__[a-z]+"/g)).toHaveLength(2)
    expect(html.match(/aria-label="Diagrama de exemplo: o app chama um gateway/g)).toHaveLength(2)
    expect(visibleText(html)).toContain('Fig. 2 · Arquitetura simplificada · diagrama de exemplo')
    expect(
      html.match(/aria-hidden="true"[^>]*class="case-diagram__box/g)?.length ?? 0,
    ).toBeGreaterThan(0)
  })

  it('mostra as três decisões, os trade-offs, os desafios e os resultados do exemplo', () => {
    const text = spaced(html)
    expect(text).toContain(
      'D1 Um banco por serviço Alternativa: banco compartilhado. Motivo: [texto de exemplo].',
    )
    expect(text).toContain('D3 Infra como código')
    expect(text).toContain('Ganhei Isolamento de falhas Times independentes Evolução por serviço')
    expect(text).toContain(
      'Perdi Consistência imediata Simplicidade de operar Consultas entre serviços',
    )
    expect(text).toContain('01 [Desafio com dados]. Texto de exemplo.')
    expect(text).toContain('[N]% [MÉTRICA 1]')
    expect(text).toContain('[N]× [MÉTRICA 2]')
  })

  it('termina com os dois botões de link e a navegação anterior e próximo', () => {
    const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, a, c]) => ({
      a,
      text: spaced(c),
    }))
    expect(links.find((l) => l.a.includes('case-link--demo'))?.text).toContain('Ver demonstração ↗')
    expect(links.find((l) => l.a.includes('case-link--code'))?.text).toContain('Ver código ↗')
    expect(
      links
        .filter((l) => l.a.includes('case-link'))
        .every((l) => l.text.includes('(abre em nova aba)')),
    ).toBe(true)
    const pager =
      /<nav class="case-pager" aria-label="Outros projetos">([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ''
    const hrefs = [...pager.matchAll(/href="([^"]*)"/g)].map((m) => m[1])
    expect(hrefs).toEqual(['/pt/projetos/pipelines-de-entrega', '/pt/projetos/rede-de-maquinas'])
    expect(spaced(pager)).toBe(
      '← Anterior Pipelines de entrega Próximo → Rede de máquinas conectadas',
    )
  })

  it('não declara landmarks próprios além das navegações da página', () => {
    for (const tag of ['<main', '<header', '<footer']) expect(html).not.toContain(tag)
  })
})

describe('estudo de caso em inglês', () => {
  const html = render('en', 'rede-de-maquinas')

  it('traduz e usa rotas em /en', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Connected machine network')
    expect(spaced(html)).toContain('[02] · [AAAA]')
    expect(spaced(html)).toContain('Problem context')
    expect(html).toContain('href="/en/projetos"')
    expect(html).toMatch(/<nav class="case-nav" aria-label="In this case"/)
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
    expect(shape(pt.Case)).toEqual(shape(en.Case))
  })
})
