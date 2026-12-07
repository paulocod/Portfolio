import { describe, expect, it } from 'vitest'
import { CONTENT_LICENSE } from './license'

describe('licença dos textos', () => {
  it('é a CC BY-NC 4.0, com o endereço oficial do Creative Commons', () => {
    expect(CONTENT_LICENSE).toEqual({
      name: 'CC BY-NC 4.0',
      url: 'https://creativecommons.org/licenses/by-nc/4.0/',
    })
  })
})
