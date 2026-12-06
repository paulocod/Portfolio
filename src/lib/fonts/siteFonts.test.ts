import { describe, expect, it, vi } from 'vitest'

const calls = vi.hoisted(() => [] as { family: string; options: Record<string, unknown> }[])

vi.mock('next/font/google', () => {
  const family = (name: string) => (options: Record<string, unknown>) => {
    calls.push({ family: name, options })
    return { className: `classe-${name}`, variable: `variavel-${name}` }
  }
  return {
    Inter: family('Inter'),
    Space_Grotesk: family('Space_Grotesk'),
    Space_Mono: family('Space_Mono'),
  }
})

vi.mock('next/font/local', () => ({
  default: (options: Record<string, unknown>) => {
    calls.push({ family: 'local', options })
    return { className: 'classe-local', variable: 'variavel-local' }
  },
}))

const { fontVariableClasses } = await import('./siteFonts')

const optionsOf = (family: string) => calls.find((call) => call.family === family)?.options ?? {}

describe('fontes do site', () => {
  it('são as três famílias do design pelo Google e a Noto Sans JP local', () => {
    expect(calls.map((call) => call.family).sort()).toEqual(
      ['Inter', 'Space_Grotesk', 'Space_Mono', 'local'].sort(),
    )
    expect(String(optionsOf('local').src)).toContain('NotoSansJP-subset.woff2')
  })

  it('o html leva só as variáveis das quatro fontes, sem classe que carregue outra por padrão', () => {
    expect(fontVariableClasses.split(' ').sort()).toEqual(
      ['variavel-Inter', 'variavel-Space_Grotesk', 'variavel-Space_Mono', 'variavel-local'].sort(),
    )
    expect(fontVariableClasses).not.toContain('classe-')
  })

  it.each([
    ['Space_Grotesk', ['500', '700'], '--font-space-grotesk'],
    ['Space_Mono', ['400', '700'], '--font-space-mono'],
    ['Inter', ['400', '600'], '--font-inter'],
  ])(
    '%s: subset latin, display swap, só os pesos usados e a variável dos tokens',
    (family, weight, variable) => {
      expect(optionsOf(family)).toMatchObject({
        subsets: ['latin'],
        display: 'swap',
        weight,
        variable,
      })
    },
  )

  it('a Noto Sans JP troca sem fallback ajustado e usa a variável dos tokens', () => {
    expect(optionsOf('local')).toMatchObject({
      display: 'swap',
      adjustFontFallback: false,
      variable: '--font-noto-sans-jp',
    })
  })

  it('só a fonte dos títulos é pré-carregada', () => {
    expect(optionsOf('Space_Grotesk').preload).toBeUndefined()
    for (const family of ['Space_Mono', 'Inter', 'local'])
      expect(optionsOf(family).preload, family).toBe(false)
  })
})
