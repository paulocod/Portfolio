import { describe, expect, it, vi } from 'vitest'
import LocaleNotFound from '@/app/[locale]/not-found'
import NotFoundPage from '@/features/notfound/NotFoundPage'

vi.mock('next/font/google', () => ({
  Rubik_Glitch: () => ({ variable: 'rubik-variavel', className: 'rubik' }),
}))

describe('not-found dentro de [locale]', () => {
  it('mostra a mesma página 404 do site, com a fonte da 404', () => {
    const element = LocaleNotFound()
    expect(element.type).toBe(NotFoundPage)
    expect(element.props.glitchClassName).toBe('rubik-variavel')
  })
})
