import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { usePageSize } from '../usePageSize'

// Stub localStorage so tests are fully isolated
const localStorageStore: Record<string, string> = {}
const localStorageMock = {
  getItem: (key: string) => localStorageStore[key] ?? null,
  setItem: (key: string, value: string) => {
    localStorageStore[key] = value
  },
  removeItem: (key: string) => {
    delete localStorageStore[key]
  },
  clear: () => {
    Object.keys(localStorageStore).forEach((k) => delete localStorageStore[k])
  }
}
vi.stubGlobal('localStorage', localStorageMock)

const KEY = 'test:pageSize'
const OPTIONS = [10, 20, 50]

describe('usePageSize', () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('uses the fallback when nothing is stored', () => {
    expect(usePageSize(KEY, 20, OPTIONS).value).toBe(20)
  })

  it('restores a previously stored value', () => {
    localStorage.setItem(KEY, '50')
    expect(usePageSize(KEY, 20, OPTIONS).value).toBe(50)
  })

  it('ignores stored values outside the allowed options', () => {
    localStorage.setItem(KEY, '7')
    expect(usePageSize(KEY, 20, OPTIONS).value).toBe(20)
  })

  it('ignores a non numeric stored value', () => {
    localStorage.setItem(KEY, 'abc')
    expect(usePageSize(KEY, 20, OPTIONS).value).toBe(20)
  })

  it('persists the value when it changes', async () => {
    const pageSize = usePageSize(KEY, 20, OPTIONS)
    pageSize.value = 10
    await nextTick()
    expect(localStorage.getItem(KEY)).toBe('10')
  })
})
