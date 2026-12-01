import { useCallback, useEffect, useRef } from 'react'

export function useRevealOnScroll<T extends HTMLElement>() {
  const observerRef = useRef<IntersectionObserver | null>(null)
  const ref = useCallback((element: T | null) => {
    if (!element) {
      observerRef.current?.disconnect()
      observerRef.current = null
      return
    }
    if (!('IntersectionObserver' in window)) {
      element.setAttribute('data-revealed', 'true')
      return
    }

    observerRef.current ??= new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    )
    observerRef.current.observe(element)
  }, [])

  useEffect(() => () => observerRef.current?.disconnect(), [])

  return ref
}
