import { useCallback, useEffect, useRef, useState } from 'react'
import { driverErrorMessage } from './errorMessages'

type AsyncDataState<T> = {
  data: T | null
  error: string | null
  loading: boolean
}

// TODO: swap for shared useAsyncData once Hasan merges
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncDataState<T>>({
    data: null,
    error: null,
    loading: true,
  })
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
        if (!cancelled) {
          setState({ data: null, error: driverErrorMessage(error), loading: false })
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const reload = useCallback(async () => {
    try {
      const data = await fetcherRef.current()
      setState({ data, error: null, loading: false })
      return data
    } catch (error) {
      setState({ data: null, error: driverErrorMessage(error), loading: false })
      throw error
    }
  }, [])

  return { ...state, reload }
}
