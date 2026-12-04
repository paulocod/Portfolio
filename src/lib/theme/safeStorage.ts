export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const memoryStorage = (): StorageLike => {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

export const getSafeStorage = (win: Window): StorageLike => {
  try {
    const storage = win.localStorage
    if (storage) return storage
  } catch {
    return memoryStorage()
  }
  return memoryStorage()
}
