import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
const fonts = readFileSync('src/layout/fonts.ts', 'utf8')

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? files(path) : [path]
  })

const sources = files('src').filter((path) => /\.tsx$/.test(path) && !/\.test\./.test(path))

const count = (tag: string): number =>
  sources.reduce(
    (total, path) =>
      total + (readFileSync(path, 'utf8').match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length,
    0,
  )

describe('ordem do layout raiz', () => {
  const order = ['site-skip-link', '<SiteHeader', '<main', '<SiteFooter'].map((marker) =>
    layout.indexOf(marker),
  )

  it('o skip link é o primeiro elemento focável, depois vêm header, main e footer', () => {
    for (const position of order) expect(position).toBeGreaterThan(-1)
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('o skip link leva ao main, que recebe foco programático', () => {
    expect(layout).toMatch(/className="site-skip-link"\s+href="#main-content"/)
    expect(layout).toMatch(/<main\s+id="main-content"\s+tabIndex=\{-1\}/)
  })

  it('o texto do skip link é traduzido', () => {
    expect(layout).toContain("getTranslations({ locale, namespace: 'Layout' })")
    expect(layout).not.toContain('Pular para o conteúdo principal')
  })

  it('carrega os estilos do layout', () => {
    expect(layout).toMatch(/import ['"][^'"]*layout\/layout\.css['"]/)
  })
})

describe('landmarks únicos', () => {
  it.each([
    ['main', 3],
    ['footer', 1],
  ])('há exatamente um <%s> no código', (tag, expected) => {
    expect(count(tag)).toBe(expected)
  })

  it('o <main> fica só no layout, na 404 global e no global-error, um em cada', () => {
    const owners = [
      'src/app/[locale]/layout.tsx',
      'src/app/global-not-found.tsx',
      'src/app/global-error.tsx',
    ]
    for (const path of owners) {
      expect(readFileSync(path, 'utf8').match(/<main[\s>]/g)).toHaveLength(1)
    }
    const others = sources.filter((path) => !owners.includes(path))
    for (const path of others) expect(readFileSync(path, 'utf8'), path).not.toMatch(/<main[\s>]/)
  })

  it('o único header de banner vem do layout', () => {
    const inLayout = sources
      .filter((path) => path.startsWith('src/layout/'))
      .reduce(
        (total, path) => total + (readFileSync(path, 'utf8').match(/<header[\s>]/g) ?? []).length,
        0,
      )
    expect(inLayout).toBe(1)
  })

  it('a página inicial não declara landmarks próprios', () => {
    const home = readFileSync('src/home/HomeSections.tsx', 'utf8')
    for (const tag of ['main', 'header', 'footer', 'nav']) expect(home).not.toContain(`<${tag}`)
  })
})

describe('cursor', () => {
  it('o layout monta o cursor depois do rodapé e do botão de subir, fora do main', () => {
    const cursor = layout.indexOf('<Cursor />')
    expect(cursor).toBeGreaterThan(layout.indexOf('<SiteFooter'))
    expect(cursor).toBeGreaterThan(layout.indexOf('<ScrollToTop />'))
    expect(cursor).toBeGreaterThan(layout.indexOf('</main>'))
    expect(layout).toContain("from '@/layout/Cursor'")
  })
})

describe('cortina de página', () => {
  it('o layout monta a cortina fora do main, junto do cursor', () => {
    expect(layout).toContain("from '@/transition/PageCurtain'")
    const curtain = layout.indexOf('<PageCurtain />')
    expect(curtain).toBeGreaterThan(layout.indexOf('</main>'))
    expect(curtain).toBeGreaterThan(layout.indexOf('<SiteFooter'))
  })
})

describe('estilos globais', () => {
  it('o layout carrega os estilos do ímã depois dos do layout', () => {
    const shell = layout.indexOf("'../../layout/layout.css'")
    const magnetic = layout.indexOf("'../../motion/magnetic.css'")
    expect(magnetic).toBeGreaterThan(shell)
  })

  it('o layout carrega os estilos do reveal depois dos tokens e do layout', () => {
    const tokens = layout.indexOf("'../../styles/tokens.css'")
    const shell = layout.indexOf("'../../layout/layout.css'")
    const reveal = layout.indexOf("'../../reveal/reveal.css'")
    expect(reveal).toBeGreaterThan(shell)
    expect(shell).toBeGreaterThan(tokens)
  })
})

describe('scripts do head', () => {
  it('o mesmo script inline leva o tema e a classe js, dentro do head e antes do body', () => {
    expect(layout).toContain("from '@/reveal/boot'")
    const script = layout.indexOf('__html: ')
    expect(script).toBeGreaterThan(layout.indexOf('<head>'))
    expect(script).toBeLessThan(layout.indexOf('</head>'))
    expect(layout.slice(script, layout.indexOf('}}', script))).toMatch(
      /themeBootScript[\s\S]*revealBootScript[\s\S]*motionBootScript/,
    )
  })

  it('só há uma tag script no layout', () => {
    expect(layout.toLowerCase().split('<script').length - 1).toBe(1)
  })
})

describe('colisão com o Tailwind', () => {
  it('nenhum componente usa a classe container do Tailwind', () => {
    for (const path of sources) {
      expect(readFileSync(path, 'utf8'), path).not.toMatch(/className="[^"]*(?<![-\w])container\b/)
    }
  })
})

describe('componentes antigos substituídos', () => {
  it.each(['Header', 'MobileHeader', 'Navbar', 'Footer', 'LanguageSwitcher'])(
    '%s foi removido',
    (name) => {
      expect(existsSync(`src/components/${name}.tsx`)).toBe(false)
    },
  )

  it('nada importa os componentes removidos', () => {
    const removed =
      /components\/(Header|MobileHeader|Navbar|Footer|LanguageSwitcher)['"]|\.\/(MobileHeader|LanguageSwitcher|Navbar)['"]/
    for (const path of sources) expect(readFileSync(path, 'utf8'), path).not.toMatch(removed)
  })
})

describe('fontes do site', () => {
  const block = (name: string) =>
    new RegExp(`const ${name} = \\w+\\(\\{([\\s\\S]*?)\\}\\)`).exec(fonts)?.[1] ?? ''

  it('as três famílias do design pelo Google e a Noto Sans JP local, sem a JetBrains Mono do site antigo', () => {
    expect(fonts).toContain("import { Inter, Space_Grotesk, Space_Mono } from 'next/font/google'")
    expect(fonts).toContain("import localFont from 'next/font/local'")
    expect(fonts).not.toContain('JetBrains')
    expect(fonts).not.toContain('jetBrains')
  })

  it('o html leva só as variáveis das fontes, sem classe de fonte que carregue outra por padrão', () => {
    expect(fonts).toContain('.map((font) => font.variable)')
    for (const name of ['spaceGrotesk', 'spaceMono', 'inter', 'notoSansJp']) {
      expect(fonts).toMatch(new RegExp(`fontVariableClasses = \\[[^\\]]*\\b${name}\\b`))
    }
    expect(fonts).not.toContain('.className')
    for (const path of ['src/app/[locale]/layout.tsx', 'src/app/global-not-found.tsx']) {
      expect(readFileSync(path, 'utf8')).toContain('className={fontVariableClasses}')
    }
  })

  it.each([
    ['spaceGrotesk', "['500', '700']"],
    ['spaceMono', "['400', '700']"],
    ['inter', "['400', '600']"],
  ])('%s: subset latin, display swap e só os pesos usados', (name, weights) => {
    const config = block(name)
    expect(config).toContain("subsets: ['latin']")
    expect(config).toContain("display: 'swap'")
    expect(config).toContain(`weight: ${weights}`)
  })

  it('só a fonte dos títulos é pré-carregada: a troca dela era o salto de layout, e pré-carregar as três custava 30% de FCP sobre a escolhida', () => {
    expect(block('spaceGrotesk')).not.toContain('preload')
    expect(block('spaceMono')).toContain('preload: false')
    expect(block('inter')).toContain('preload: false')
    expect(block('notoSansJp')).toContain('preload: false')
  })
})
