import { useEffect, useRef } from 'react'

const WHEEL_DAMPING = 0.68
const EASING = 0.1

function getMaxScrollY() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
}

export function useDampedWheelScroll(enabled: boolean) {
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const main = mainRef.current
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!enabled || !main || motionPreference.matches) return

    let targetY = window.scrollY
    let animationFrame = 0

    function stopEasing() {
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
      targetY = window.scrollY
    }

    function canScrollWithinTarget(target: EventTarget | null, deltaY: number) {
      let element = target instanceof Element ? target : null

      while (element && element !== main) {
        if (element instanceof HTMLElement) {
          const overflowY = window.getComputedStyle(element).overflowY
          const maxScroll = element.scrollHeight - element.clientHeight
          const canMove = deltaY > 0 ? element.scrollTop < maxScroll - 1 : element.scrollTop > 1

          if ((overflowY === 'auto' || overflowY === 'scroll') && maxScroll > 1 && canMove) {
            return true
          }
        }
        element = element.parentElement
      }

      return false
    }

    function isEditableTarget(target: EventTarget | null) {
      return (
        target instanceof Element &&
        Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
      )
    }

    function animateScroll() {
      const maxY = getMaxScrollY()
      targetY = Math.max(0, Math.min(maxY, targetY))
      const remaining = targetY - window.scrollY
      if (Math.abs(remaining) < 1) {
        window.scrollTo({ top: targetY, behavior: 'instant' })
        animationFrame = 0
        return
      }

      window.scrollTo({ top: window.scrollY + remaining * EASING, behavior: 'instant' })
      animationFrame = window.requestAnimationFrame(animateScroll)
    }

    function handleWheel(event: WheelEvent) {
      if (
        motionPreference.matches ||
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaY === 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        isEditableTarget(event.target)
      ) {
        return
      }

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      const deltaY = event.deltaY * unit
      if (canScrollWithinTarget(event.target, deltaY)) return

      const currentY = window.scrollY
      const maxY = getMaxScrollY()
      if (
        (deltaY < 0 && currentY === 0 && targetY === 0) ||
        (deltaY > 0 && currentY >= maxY && targetY >= maxY)
      ) {
        return
      }

      event.preventDefault()
      if (!animationFrame) targetY = currentY
      targetY = Math.max(0, Math.min(maxY, targetY + deltaY * WHEEL_DAMPING))
      if (!animationFrame) animationFrame = window.requestAnimationFrame(animateScroll)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (
        !isEditableTarget(event.target) &&
        ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)
      ) {
        stopEasing()
      }
    }

    function handleAnchorNavigation(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        stopEasing()
      }
    }

    function handleMotionPreferenceChange(event: MediaQueryListEvent) {
      if (event.matches) stopEasing()
    }

    main.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('click', handleAnchorNavigation, true)
    window.addEventListener('keydown', handleKeyDown)
    motionPreference.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      main.removeEventListener('wheel', handleWheel)
      window.removeEventListener('click', handleAnchorNavigation, true)
      window.removeEventListener('keydown', handleKeyDown)
      motionPreference.removeEventListener('change', handleMotionPreferenceChange)
      stopEasing()
    }
  }, [enabled])

  return mainRef
}
