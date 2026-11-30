import { useSearchParams } from 'react-router'

export type UrlStateValue = string | number | boolean | null | undefined

export function useUrlState() {
  const [searchParams, setSearchParams] = useSearchParams()

  function setParams(updates: Record<string, UrlStateValue>, options?: { replace?: boolean }) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(updates)) {
          if (value === null || value === undefined || value === '') {
            next.delete(key)
          } else {
            next.set(key, typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value))
          }
        }
        return next
      },
      { replace: options?.replace ?? false },
    )
  }

  function getParam(key: string) {
    return searchParams.get(key)
  }

  return { searchParams, getParam, setParams }
}
