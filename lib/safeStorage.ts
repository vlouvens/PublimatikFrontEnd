export type StorageLike = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
  isAvailable: boolean
}

const memoryStore = new Map<string, string>()

const memoryStorage: StorageLike = {
  getItem: key => (memoryStore.has(key) ? memoryStore.get(key)! : null),
  setItem: (key, value) => {
    memoryStore.set(key, value)
  },
  removeItem: key => {
    memoryStore.delete(key)
  },
  isAvailable: false,
}

export function getSafeStorage(): StorageLike {
  if (typeof window === 'undefined') return memoryStorage
  try {
    const testKey = '__storage_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return {
      getItem: key => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
      removeItem: key => window.localStorage.removeItem(key),
      isAvailable: true,
    }
  } catch {
    return memoryStorage
  }
}
