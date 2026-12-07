import { describe, expect, it } from 'vitest'
import { contactLinks } from './contactLinks'

describe('contactLinks', () => {
  it('são endereços completos', () => {
    expect(contactLinks.email).toMatch(/^mailto:[^@\s]+@[^@\s]+$/)
    for (const key of ['linkedin', 'medium', 'devto', 'tabnews'] as const) {
      expect(contactLinks[key]).toMatch(/^https:\/\//)
    }
  })
})
