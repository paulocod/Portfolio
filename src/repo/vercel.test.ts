import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))

describe('vercel.json', () => {
  it('instala pelo lock, como o CI', () => {
    expect(vercel.installCommand).toBe('npm ci')
  })

  it('não fixa a URL do site: ela sai do ambiente da Vercel', () => {
    expect(vercel.env?.NEXT_PUBLIC_SITE_URL).toBeUndefined()
  })

  it('não define cabeçalhos: eles vivem só em headers.config.mjs', () => {
    expect(vercel).not.toHaveProperty('headers')
  })

  it('só publica a main e a dev', () => {
    expect(vercel.git?.deploymentEnabled).toEqual({ main: true, dev: true, '**': false })
  })
})
