import { describe, expect, it } from 'vitest'
import { bodyToMarkdown, buildPostMarkdown } from './postMarkdown'

const SITE = 'https://exemplo.dev'

const FIGURE =
  '<Figure src="/imgs/journal/fluxo.svg" width={1600} height={800} alt="O cliente manda a chave" caption="o caminho da chave" />'

describe('bodyToMarkdown', () => {
  it('troca a Figure por imagem com a URL absoluta e a legenda em itálico logo abaixo', () => {
    expect(bodyToMarkdown(`antes\n\n${FIGURE}\n\ndepois`, SITE)).toBe(
      'antes\n\n![O cliente manda a chave](https://exemplo.dev/imgs/journal/fluxo.svg)\n*o caminho da chave*\n\ndepois',
    )
  })

  it('mantém URL absoluta da imagem como está', () => {
    const body = '<Figure src="https://cdn.dev/a.png" width={1} height={1} alt="a" caption="b" />'
    expect(bodyToMarkdown(body, SITE)).toBe('![a](https://cdn.dev/a.png)\n*b*')
  })

  it('aceita atributos em outra ordem, em várias linhas e a numeração opcional', () => {
    const body = `<Figure\n  caption="legenda"\n  alt="texto"\n  number="2"\n  height={10}\n  width={20}\n  src="/a.png"\n/>`
    expect(bodyToMarkdown(body, SITE)).toBe('![texto](https://exemplo.dev/a.png)\n*legenda*')
  })

  it('escapa colchetes e asteriscos que quebrariam a imagem e a legenda', () => {
    const body = '<Figure src="/a.png" width={1} height={1} alt="a [b]" caption="c *d*" />'
    expect(bodyToMarkdown(body, SITE)).toBe('![a \\[b\\]](https://exemplo.dev/a.png)\n*c \\*d\\**')
  })

  it('escapa a barra invertida antes dos outros caracteres, para ela não desfazer o escape', () => {
    const body = '<Figure src="/a.png" width={1} height={1} alt="a \\] b\\" caption="c \\* d\\" />'
    expect(bodyToMarkdown(body, SITE)).toBe(
      '![a \\\\\\] b\\\\](https://exemplo.dev/a.png)\n*c \\\\\\* d\\\\*',
    )
  })

  it('deixa o texto, o código e o HTML de bloco sem mexer', () => {
    const body = '## Título\n\n```ts\nconst a = <Figure>\n```\n\nTexto com `<Figure />` inline.'
    expect(bodyToMarkdown(body, SITE)).toBe(body)
  })

  it('recusa componente JSX desconhecido, para não vazar tag crua no markdown', () => {
    expect(() => bodyToMarkdown('<Callout tone="warn" />', SITE)).toThrow(/Callout/)
  })

  it('recusa Figure sem atributo obrigatório', () => {
    expect(() => bodyToMarkdown('<Figure src="/a.png" alt="a" />', SITE)).toThrow(/caption|width/)
  })
})

describe('buildPostMarkdown', () => {
  const base = {
    title: 'Idempotência',
    summary: 'Como evitar cobrança em dobro.',
    date: '2026-12-10',
    authorName: 'Paulo Campos',
    body: 'Texto.\n',
    links: [{ label: 'Stripe', url: 'https://docs.stripe.com/api/idempotent_requests' }],
    linksLabel: 'Links citados',
    siteUrl: SITE,
  }

  it('abre com título, resumo, autor e data, segue com o corpo e fecha com os links citados', () => {
    expect(buildPostMarkdown(base)).toBe(
      [
        '# Idempotência',
        '',
        '> Como evitar cobrança em dobro.',
        '',
        'Paulo Campos · 2026-12-10',
        '',
        'Texto.',
        '',
        '## Links citados',
        '',
        '- [Stripe](https://docs.stripe.com/api/idempotent_requests)',
        '',
      ].join('\n'),
    )
  })

  it('sem links, não escreve a seção', () => {
    expect(buildPostMarkdown({ ...base, links: [] })).not.toContain('Links citados')
  })

  it('vídeo traz o endereço do YouTube logo depois da linha do autor', () => {
    const text = buildPostMarkdown({ ...base, videoId: 'abc123' })
    expect(text).toContain(
      'Paulo Campos · 2026-12-10\n\n<https://www.youtube.com/watch?v=abc123>\n\nTexto.',
    )
  })

  it('termina em uma quebra de linha só', () => {
    expect(buildPostMarkdown(base).endsWith('\n')).toBe(true)
    expect(buildPostMarkdown(base).endsWith('\n\n')).toBe(false)
    expect(buildPostMarkdown({ ...base, links: [] }).endsWith('Texto.\n')).toBe(true)
  })
})
