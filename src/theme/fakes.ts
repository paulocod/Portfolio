export interface FakeStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export const createFakeStorage = (initial: Record<string, string> = {}): FakeStorage => {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

export const createFakeDocument = () => {
  const dataset: Record<string, string> = {}
  return { documentElement: { dataset } } as unknown as Document & {
    documentElement: { dataset: Record<string, string> }
  }
}

export const brokenStorage: FakeStorage = {
  getItem: () => {
    throw new Error('bloqueado')
  },
  setItem: () => {
    throw new Error('bloqueado')
  },
}
