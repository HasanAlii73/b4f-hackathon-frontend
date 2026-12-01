import { describe, expect, it, vi } from 'vitest'
import { beginLoadingStatus, getLoadingStatus, subscribeToLoadingStatus } from './loadingStatus'

describe('loading status', () => {
  it('stays active until every tracked load finishes', () => {
    const finishFirst = beginLoadingStatus()
    const finishSecond = beginLoadingStatus()

    expect(getLoadingStatus()).toBe(true)
    finishFirst()
    expect(getLoadingStatus()).toBe(true)
    finishSecond()
    expect(getLoadingStatus()).toBe(false)
  })

  it('notifies subscribers when the status changes and ignores duplicate finishes', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToLoadingStatus(listener)
    const finish = beginLoadingStatus()

    finish()
    finish()
    unsubscribe()

    expect(listener).toHaveBeenCalledTimes(2)
    expect(getLoadingStatus()).toBe(false)
  })
})
