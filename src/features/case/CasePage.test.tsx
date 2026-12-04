import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../../components/layout/testHtml'
import { getProject, PROJECT_SECTIONS } from '../../lib/content/projects'
import { en, pt } from '../../messages'
import CasePage from './CasePage'

const render = (locale: 'en' | 'pt', slug = 'plataforma-de-servicos') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <CasePage slug={slug} />
    </NextIntlClientProvider>,
  )

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const part = (html: string, pattern: RegExp) => pattern.exec(html)?.[1] ?? ''

describe('projeto aberto em português', () => {
  const html = render('pt')

  it('tem um h1 só, com o título simples do projeto, e o resumo logo abaixo', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toMatch(/<h1[^>]*class="case__title"[^>]*>Plataforma de serviços<\/h1>/)
    expect(spaced(html)).toContain(
      'Fronteiras entre serviços, eventos e contratos. [MÉTRICA] de impacto.',
    )
    expect(html).not.toContain('case-hero')
    expect(html).not.toContain('--case-turn')
  })

  it('volta para a lista de projetos', () => {
    expect(html).toMatch(/<a[^>]*class="case__back"[^>]*href="\/pt\/projetos"[^>]*>/)
    expect(visibleText(part(html, /<a[^>]*class="case__back"[^>]*>([\s\S]*?)<\/a>/))).toBe(
      '← Projetos',
    )
  })

  it('a faixa de fatos traz papel, período, stack do projeto e resultado, como lista de definição', () => {
    const facts = part(html, /<dl class="case-facts">([\s\S]*?)<\/dl>/)
    expect(facts.match(/<dt/g)).toHaveLength(4)
    expect(spaced(facts)).toBe(
      'Papel Tech lead Período [AAAA]–[AAAA] Stack TypeScript · Node.js · NestJS · PostgreSQL · Kafka · AWS Resultado [N]% menos incidentes',
    )
  })

  it('a figura tem moldura de tamanho reservado, texto alternativo e legenda', () => {
    const figure = part(html, /<figure class="case-figure">([\s\S]*?)<\/figure>/)
    expect(figure).toMatch(
      /<div class="case-figure__frame" role="img" aria-label="Diagrama de arquitetura do caso">/,
    )
    expect(visibleText(part(figure, /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/))).toBe(
      'Figura 1 · visão geral',
    )
  })

  it('o índice lateral "Neste caso" lista as oito seções, só com o nome, com âncoras', () => {
    expect(html).toMatch(/<nav class="case-nav" aria-label="Neste caso"/)
    const nav = part(html, /<nav class="case-nav"[^>]*>([\s\S]*?)<\/nav>/)
    const links = [...nav.matchAll(/<a[^>]*href="#([a-z-]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    expect(links.map((item) => item[1])).toEqual([...PROJECT_SECTIONS])
    expect(links.map((item) => spaced(item[2]))).toEqual([
      'Contexto',
      'Problema',
      'Restrições',
      'Arquitetura',
      'Decisões',
      'Resultado',
      'O que ficou de fora',
      'Aprendizados',
    ])
    expect(nav).not.toContain('case-nav__number')
    expect(nav).toMatch(/<a[^>]*href="#context"[^>]*aria-current="location"/)
  })

  it('a leitura é linear: oito seções na ordem do índice, cada uma nomeada pelo seu h2, sem nada que abra ou feche', () => {
    const ids = [...html.matchAll(/<section id="([a-z-]+)"[^>]*aria-labelledby="\1-title"/g)].map(
      (match) => match[1],
    )
    expect(ids).toEqual([...PROJECT_SECTIONS])
    expect(html.match(/<h2[\s>]/g)).toHaveLength(8)
    expect(html).not.toContain('<button')
    expect(html).not.toContain('aria-expanded')
    const context = part(html, /<section id="context"[^>]*>([\s\S]*?)<\/section>/)
    expect(spaced(context)).toBe(
      '01 Contexto [Texto de exemplo com duas ou três frases sobre este bloco, em coluna de leitura.]',
    )
  })

  it('mostra as tags do projeto junto do índice', () => {
    const tags = part(html, /<ul class="case__tags"[^>]*>([\s\S]*?)<\/ul>/)
    expect(spaced(tags)).toBe('TypeScript Eventos Postgres')
  })

  it('termina com o projeto anterior e o próximo, que só ciclam pelos casos', () => {
    const pager = part(
      html,
      /<nav class="case-pager" aria-label="Outros projetos">([\s\S]*?)<\/nav>/,
    )
    const hrefs = [...pager.matchAll(/href="([^"]*)"/g)].map((m) => m[1])
    expect(hrefs).toEqual(['/pt/projetos/pipelines-de-entrega', '/pt/projetos/rede-de-maquinas'])
    expect(spaced(pager)).toBe(
      '← Projeto anterior Anterior Pipelines de entrega Próximo projeto Próximo → Rede de máquinas conectadas',
    )
  })

  it('não declara landmarks próprios além das navegações da página', () => {
    for (const tag of ['<main', '<header', '<footer']) expect(html).not.toContain(tag)
  })
})

describe('projeto aberto sem figura', () => {
  it('não reserva moldura quando o projeto não tem visual', () => {
    expect(getProject('pt', 'pagamentos-e-cobranca')?.visual.kind).toBe('none')
    expect(render('pt', 'pagamentos-e-cobranca')).not.toContain('<figure')
  })
})

describe('projeto aberto em inglês', () => {
  const html = render('en', 'rede-de-maquinas')

  it('traduz rótulos, fatos e seções e usa rotas em /en', () => {
    expect(visibleText(part(html, /<h1[^>]*>([\s\S]*?)<\/h1>/))).toBe('Connected machine network')
    expect(html).toContain('href="/en/projetos"')
    expect(html).toMatch(/<nav class="case-nav" aria-label="In this case"/)
    const facts = spaced(part(html, /<dl class="case-facts">([\s\S]*?)<\/dl>/))
    expect(facts).toBe(
      'Role Tech lead Period [AAAA]–[AAAA] Stack Go · Python · AWS · DynamoDB · SQS · CloudWatch Outcome [N]% fewer incidents',
    )
    expect(spaced(html)).toContain('07 Out of scope')
    expect(spaced(html)).toContain('Previous project')
    expect(spaced(html)).toContain('Next project')
  })
})
