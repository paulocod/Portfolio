import { describe, expect, expectTypeOf, it } from 'vitest'
import { routing } from '@/lib/i18n/routing'
import {
  type CustomStackItem,
  getRole,
  getRoles,
  ROLE_CONTENT,
  type RoleContent,
  type RoleStackItem,
  toRole,
} from './roles'
import { getStackItem, type StackId, type StackItem } from './stack'

const [first, second] = routing.locales

describe('modelo de cargo', () => {
  it('são os 4 cargos da trajetória da HomeFinal, do atual ao mais antigo', () => {
    expect(ROLE_CONTENT.map((entry) => entry.end === undefined)).toEqual([
      true,
      false,
      false,
      false,
    ])
    const roles = getRoles('pt')
    expect(roles.map((role) => role.shortTitle)).toEqual(['Tech lead', 'Sênior', 'Pleno', 'Júnior'])
    expect(roles.slice(0, 3).map((role) => role.title)).toEqual([
      'Tech lead',
      'Engenheiro sênior',
      'Engenheiro pleno',
    ])
  })

  it.each(routing.locales)('em %s, todo cargo tem os campos preenchidos', (locale) => {
    const roles = getRoles(locale)
    expect(roles).toHaveLength(4)
    for (const role of roles) {
      const where = `${locale}/${role.slug}`
      for (const value of [role.company, role.title, role.shortTitle, role.headline, role.start])
        expect(value.trim(), where).not.toBe('')
      expect(role.current, where).toBe(role.end === undefined)
      expect(role.responsibilities.length, where).toBeGreaterThan(0)
      expect(role.contributions.length, where).toBeGreaterThan(0)
      for (const line of [...role.responsibilities, ...role.contributions])
        expect(line.trim(), where).not.toBe('')
      expect(role.stack.length, where).toBeGreaterThan(0)
      if (role.image) expect(role.image.alt.trim(), where).not.toBe('')
    }
  })

  it('PT e EN têm a mesma quantidade de responsabilidades e contribuições', () => {
    expect(getRoles(first).map((role) => role.slug)).toEqual(
      getRoles(second).map((role) => role.slug),
    )
    for (const entry of ROLE_CONTENT) {
      const a = getRole(first, entry.slug)
      const b = getRole(second, entry.slug)
      if (!a || !b) throw new Error(entry.slug)
      expect(a.responsibilities.length, entry.slug).toBe(b.responsibilities.length)
      expect(a.contributions.length, entry.slug).toBe(b.contributions.length)
    }
  })

  it('as tecnologias de um mesmo cargo são todas diferentes', () => {
    for (const role of ROLE_CONTENT) {
      const names = role.stack.map((entry) => (typeof entry === 'string' ? entry : entry.custom))
      expect(new Set(names).size).toBe(names.length)
    }
  })

  it('slugs únicos e todo item de stack de um cargo existe', () => {
    const slugs = ROLE_CONTENT.map((entry) => entry.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const entry of ROLE_CONTENT)
      for (const id of entry.stack)
        if (typeof id === 'string') expect(getStackItem(id), `${entry.slug} → ${id}`).toBeDefined()
  })

  it('a imagem é opcional e, quando existe, tem tamanho e texto alternativo nos dois idiomas', () => {
    const role = getRoles('pt')[0]
    expect(role.title).toBe('Tech lead')
    expect(getRoles('en')[1].title).toBe('Senior engineer')
    for (const entry of ROLE_CONTENT)
      if (entry.image) {
        expect(entry.image.width).toBeGreaterThan(0)
        expect(entry.image.height).toBeGreaterThan(0)
        for (const locale of routing.locales) expect(entry.image.alt[locale].trim()).not.toBe('')
      }
  })

  it('acha por slug e devolve undefined para slug que não existe', () => {
    const slug = ROLE_CONTENT[0].slug
    expect(getRole('pt', slug)?.company).toBe('[Empresa atual]')
    expect(getRole('en', slug)?.company).toBe('[Current company]')
    expect(getRole('pt', 'nao-existe')).toBeUndefined()
  })

  it('monta a imagem do cargo no idioma pedido, com src e tamanho preservados', () => {
    const entry: RoleContent = {
      ...ROLE_CONTENT[0],
      image: {
        src: '/cargo.png',
        width: 640,
        height: 480,
        alt: { pt: 'Foto do time', en: 'Team photo' },
      },
    }
    expect(toRole(entry, 'en').image).toEqual({
      src: '/cargo.png',
      width: 640,
      height: 480,
      alt: 'Team photo',
    })
    expect(toRole(entry, 'pt').image?.alt).toBe('Foto do time')
    expect(toRole(ROLE_CONTENT[0], 'en')).not.toHaveProperty('image')
  })

  it('aceita item de stack solto, que vira nome sem nível nem categoria, igual em PT e EN', () => {
    const entry: RoleContent = { ...ROLE_CONTENT[0], stack: [{ custom: 'Kotlin' }, 'kafka'] }
    for (const locale of routing.locales) {
      const [custom, known] = toRole(entry, locale).stack
      expect(custom, locale).toEqual({ name: 'Kotlin', custom: true })
      expect(known, locale).toMatchObject({ id: 'kafka', name: 'Kafka', level: 'production' })
      expect(known.custom, locale).toBe(false)
    }
  })

  it('StackId inválido no cargo continua lançando erro', () => {
    const entry = { ...ROLE_CONTENT[0], stack: ['kotlin'] } as unknown as RoleContent
    expect(() => toRole(entry, 'pt')).toThrow(/kotlin/)
  })

  it('a stack do cargo é uma união discriminada por custom', () => {
    expectTypeOf<RoleContent['stack'][number]>().toEqualTypeOf<
      StackId | { readonly custom: string }
    >()
    expectTypeOf<Extract<RoleStackItem, { custom: true }>>().toEqualTypeOf<CustomStackItem>()
    expectTypeOf<CustomStackItem>().toEqualTypeOf<{
      readonly name: string
      readonly custom: true
    }>()
    expectTypeOf<Extract<RoleStackItem, { custom: false }>>().toExtend<StackItem>()
  })

  it('o tech lead tem a stack do ExperienciaFinal, com Kotlin solto, igual em PT e EN', () => {
    for (const locale of routing.locales) {
      const stack = getRole(locale, 'tech-lead')?.stack ?? []
      expect(
        stack.map((item) => item.name),
        locale,
      ).toEqual(['Kotlin', 'Kafka', 'AWS'])
      expect(stack[0], locale).toEqual({ name: 'Kotlin', custom: true })
    }
  })
})
