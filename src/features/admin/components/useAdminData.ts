import { useCallback, useEffect, useRef, useState } from 'react'

type AdminDataState<T> = { data: T | null; error: unknown; loading: boolean }

export function useAdminData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AdminDataState<T>>({ data: null, error: null, loading: true })
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
    let cancelled = false
    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false })
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ data: null, error, loading: false })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const reload = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }))
    try {
      const data = await fetcherRef.current()
      setState({ data, error: null, loading: false })
      return data
    } catch (error) {
      setState((current) => ({ ...current, error, loading: false }))
      throw error
    }
  }, [])

  return { ...state, reload }
}
