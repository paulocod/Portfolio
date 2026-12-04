import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

const noMatch = (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
})

class IdleObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

Element.prototype.scrollIntoView = () => undefined

beforeEach(() => {
  vi.stubGlobal('matchMedia', noMatch)
  vi.stubGlobal('IntersectionObserver', IdleObserver)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
