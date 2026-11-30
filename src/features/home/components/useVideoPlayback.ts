import { useCallback, useEffect, useRef, useState } from 'react'

type ConnectionInfo = {
  saveData?: boolean
  effectiveType?: string
  addEventListener?: (type: 'change', listener: () => void) => void
  removeEventListener?: (type: 'change', listener: () => void) => void
}

function getConnection(): ConnectionInfo | undefined {
  if (typeof navigator === 'undefined') return undefined
  return (navigator as Navigator & { connection?: ConnectionInfo }).connection
}

function isSlowConnection(connection: ConnectionInfo | undefined) {
  return (
    connection?.saveData === true ||
    connection?.effectiveType === 'slow-2g' ||
    connection?.effectiveType === '2g'
  )
}

export function useVideoPlayback() {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRefObject = useRef<HTMLVideoElement | null>(null)
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null)
  const [canLoad, setCanLoad] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [slowConnection, setSlowConnection] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [inView, setInView] = useState(true)
  const [userPaused, setUserPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)

  const videoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRefObject.current = el
    setVideoEl(el)
  }, [])

  useEffect(() => {
    let cancelled = false
    let idleId: number | undefined
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const start = () => {
      if (!cancelled) setCanLoad(true)
    }

    const w = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout?: number }) => number
      cancelIdleCallback?: (id: number) => void
    }

    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(start, { timeout: 2000 })
    } else {
      timeoutId = setTimeout(start, 0)
    }

    return () => {
      cancelled = true
      if (idleId !== undefined && typeof w.cancelIdleCallback === 'function') {
        w.cancelIdleCallback(idleId)
      }
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', update)
      return () => media.removeEventListener('change', update)
    }
    return undefined
  }, [])

  useEffect(() => {
    const connection = getConnection()
    const update = () => setSlowConnection(isSlowConnection(connection))
    update()
    if (!connection?.addEventListener) return
    connection.addEventListener('change', update)
    return () => connection.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState === 'visible')
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
<<<<<<< HEAD
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0,
    })
=======
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    )
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const markFailed = useCallback(() => setFailed(true), [])
  const togglePlay = useCallback(() => setUserPaused((current) => !current), [])

  const posterOnly = reducedMotion || slowConnection || failed
  const showVideo = canLoad && !posterOnly
  const shouldPlay = showVideo && pageVisible && inView && !userPaused

  useEffect(() => {
    const video = videoEl
    if (!video) return
    if (!shouldPlay) {
      video.pause()
      return
    }
    void Promise.resolve().then(() => {
      try {
        const attempt = video.play()
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(() => markFailed())
        }
      } catch {
        markFailed()
      }
    })
  }, [shouldPlay, videoEl, markFailed])

  useEffect(() => {
    const video = videoEl
    if (!video) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    return () => {
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
    }
  }, [videoEl])

  return {
    containerRef,
    videoRef,
    canLoad,
    showVideo,
    posterOnly,
    shouldPlay,
    userPaused,
    playing,
    togglePlay,
    markFailed,
  }
}
