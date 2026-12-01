let activeLoads = 0
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

export function getLoadingStatus() {
  return activeLoads > 0
}

export function subscribeToLoadingStatus(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function beginLoadingStatus() {
  activeLoads += 1
  notify()

  let active = true
  return () => {
    if (!active) return
    active = false
    activeLoads = Math.max(0, activeLoads - 1)
    notify()
  }
}
