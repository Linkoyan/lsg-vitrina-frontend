import { ref, watch, type Ref } from 'vue'

// Persists the rows per page choice of a paginator in localStorage
export function usePageSize(key: string, fallback: number, options: number[]): Ref<number> {
  const stored = Number(localStorage.getItem(key))
  const pageSize = ref(options.includes(stored) ? stored : fallback)

  watch(pageSize, (value) => {
    localStorage.setItem(key, String(value))
  })

  return pageSize
}
