import { describe, expect, it } from 'vitest'
import { routing } from '../i18n/routing'
import { getRole, getRoles, ROLE_CONTENT, type RoleContent, toRole } from './roles'
import { isStackId } from './stack'

const [first, second] = routing.locales

describe('modelo de cargo', () => {
  it('são 4 cargos, a trajetória da Home, do mais recente ao mais antigo', () => {
    expect(ROLE_CONTENT).toHaveLength(4)
    expect(ROLE_CONTENT.map((entry) => entry.end === undefined)).toEqual([
      true,
      false,
      false,
      false,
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

  it('PT e EN têm os mesmos cargos, com o mesmo slug e a mesma forma', () => {
    expect(getRoles(first).map((role) => role.slug)).toEqual(
      getRoles(second).map((role) => role.slug),
    )
    for (const entry of ROLE_CONTENT) {
      const a = getRole(first, entry.slug)
      const b = getRole(second, entry.slug)
      if (!a || !b) throw new Error(entry.slug)
      expect(a.responsibilities.length, entry.slug).toBe(b.responsibilities.length)
      expect(a.contributions.length, entry.slug).toBe(b.contributions.length)
      expect(Boolean(a.image), entry.slug).toBe(Boolean(b.image))
      expect([a.start, a.end, a.current], entry.slug).toEqual([b.start, b.end, b.current])
      expect(a.stack, entry.slug).toEqual(b.stack)
    }
  })

  it('slugs únicos e todo item de stack de um cargo existe', () => {
    const slugs = ROLE_CONTENT.map((entry) => entry.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const entry of ROLE_CONTENT)
      for (const id of entry.stack) expect(isStackId(id), `${entry.slug} → ${id}`).toBe(true)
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
})
