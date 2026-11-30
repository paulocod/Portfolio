import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { visibleText } from '../layout/testHtml'
import en from '../messages/en.json'
import pt from '../messages/pt.json'
import ExperiencePage from './ExperiencePage'

const render = (locale: 'en' | 'pt') =>
  renderToString(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <ExperiencePage />
    </NextIntlClientProvider>,
  )

const JOB = /<li class="experience-job(?=[ "])/

const spaced = (html: string) => visibleText(html.replace(/></g, '> <'))

const anchors = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    attributes,
    href: /href="([^"]*)"/.exec(attributes)?.[1] ?? '',
    text: spaced(content),
  }))

describe('página Experiência em português', () => {
  const html = render('pt')

  it('tem um h1 só, "Experiência", e a etiqueta com o japonês marcado', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Experiência')
    expect(visibleText(html)).toContain('04 — Experiência · 経歴')
    expect(html).toMatch(/<span lang="ja">経歴<\/span>/)
  })

  it('oferece os dois currículos para baixar, com o idioma do arquivo em hreflang e lang só no texto em inglês', () => {
    const links = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(links.map((item) => item.href)).toEqual([
      '/files/desenvolvedor.pdf',
      '/files/software-engineer.pdf',
    ])
    expect(links.map((item) => item.text)).toEqual(['Currículo PT ↓', 'Resume EN ↓'])
    for (const link of links) expect(link.attributes).toContain('download=""')
    expect(links[0].attributes).toMatch(/hreflang="pt"/i)
    expect(links[0].attributes).not.toMatch(/\slang=/)
    expect(links[1].attributes).toMatch(/hreflang="en"/i)
    expect(links[1].attributes).toMatch(/\slang="en"/)
  })

  it('lista três cargos numa ol nomeada, e cada um é uma seção nomeada pela empresa em um h2', () => {
    expect(html).toMatch(
      /<ol class="experience-list" aria-label="Cargos, do mais recente ao mais antigo">/,
    )
    expect(html.match(/<li class="experience-job(?: experience-job--current)?">/g)).toHaveLength(3)
    expect(html.match(/<h2 class="experience-job__company"/g)).toHaveLength(3)
    expect(html.match(/<article[^>]*aria-labelledby="job-\d-company"/g)).toHaveLength(3)
  })

  it('o primeiro cargo é o atual, até hoje, e só ele', () => {
    const jobs = html.split(JOB).slice(1)
    expect(jobs[0]).toContain('experience-job--current')
    expect(spaced(jobs[0])).toContain('[AAAA] até hoje [EMPRESA ATUAL] Tech lead')
    for (const job of jobs.slice(1)) expect(job).not.toContain('experience-job--current')
  })

  it('cada cargo traz responsabilidades, contribuições, resultados e tecnologias', () => {
    const first = html.split(JOB)[1]
    expect(spaced(first)).toContain(
      'Responsabilidades Define a arquitetura e as prioridades técnicas. Revisa decisões de desenho, dados e segurança. Lidera um time de [N] pessoas.',
    )
    expect(spaced(first)).toContain(
      'Contribuições [Texto de exemplo: o que mudou por causa do seu trabalho.]',
    )
    expect(spaced(first)).toContain('Resultados [N]% [MÉTRICA] [N]× [MÉTRICA]')
    expect(
      [...first.matchAll(/<li class="experience-job__tag">([^<]*)<\/li>/g)].map((m) => m[1]),
    ).toEqual(['TypeScript', 'AWS', 'Terraform'])
    const third = html.split(JOB)[3]
    expect(spaced(third)).toContain('Engenheiro de software')
    expect(spaced(third)).toContain('[Responsabilidade 1] [Responsabilidade 2]')
  })

  it('as tecnologias de um mesmo cargo são todas diferentes, para servirem de chave', () => {
    for (const messages of [pt, en]) {
      for (const job of messages.Experience.Jobs) {
        expect(new Set(job.tech).size).toBe(job.tech.length)
      }
    }
  })

  it('a chave ResumeLabel, que ninguém usava, saiu', () => {
    for (const messages of [pt, en])
      expect(Object.keys(messages.Experience)).not.toContain('ResumeLabel')
  })

  it('os rótulos são h3, para a hierarquia ficar h1, h2 (empresa) e h3', () => {
    const first = html.split(JOB)[1]
    expect(first.match(/<h3 class="experience-job__label"/g)).toHaveLength(3)
  })

  it('o ano em contorno é lido, porque o período do cargo atual ("até hoje") não traz o ano', () => {
    expect(html.match(/<p class="experience-job__year">/g)).toHaveLength(3)
    expect(html).not.toContain('experience-job__year" aria-hidden')
  })

  it('todo cargo tem um ano, no ano em contorno ou no período', () => {
    for (const messages of [pt, en]) {
      for (const job of messages.Experience.Jobs) {
        expect(`${job.year} ${job.period}`).toMatch(/\[AAAA\]|\d{4}/)
        expect(job.year).toMatch(/\[AAAA\]|\d{4}/)
      }
    }
  })

  it('as contribuições existem no HTML de todos os cargos, em qualquer largura', () => {
    expect(html.match(/<div class="experience-job__contribution">/g)).toHaveLength(3)
  })

  it('não declara landmarks próprios nem links vazios', () => {
    for (const tag of ['<main', '<header', '<footer', '<nav', 'href="#"'])
      expect(html).not.toContain(tag)
  })
})

describe('página Experiência em inglês', () => {
  const html = render('en')

  it('traduz e marca os currículos: PT em inglês sem lang, EN sem lang', () => {
    expect(visibleText(/<h1[\s\S]*?<\/h1>/.exec(html)?.[0] ?? '')).toBe('Experience')
    expect(visibleText(html)).toContain('04 — Experience · 経歴')
    const links = anchors(html).filter((item) => item.href.startsWith('/files/'))
    expect(links.map((item) => item.text)).toEqual(['Resume PT ↓', 'Resume EN ↓'])
    for (const link of links) expect(link.attributes).not.toMatch(/\slang=/)
    expect(links[0].attributes).toMatch(/hreflang="pt"/i)
    expect(html).toMatch(
      /<ol class="experience-list" aria-label="Roles, from most recent to oldest">/,
    )
    expect(spaced(html)).toContain('to date')
  })
})

describe('ordem cronológica inversa', () => {
  it('o primeiro é o atual e os anos numéricos, quando houver, nunca crescem do primeiro para o último', () => {
    for (const messages of [pt, en]) {
      const jobs = messages.Experience.Jobs
      expect(jobs[0].current).toBe(true)
      expect(jobs.slice(1).every((job) => job.current === false)).toBe(true)
      const years = jobs
        .map((job) => /\d{4}/.exec(job.year)?.[0])
        .filter((year): year is string => year !== undefined)
        .map(Number)
      for (let index = 1; index < years.length; index += 1) {
        expect(years[index]).toBeLessThanOrEqual(years[index - 1])
      }
    }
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
    expect(shape(pt.Experience)).toEqual(shape(en.Experience))
  })
})
