import { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { getErrorMessage, AppError } from './errors'

describe('getErrorMessage', () => {
  it('uses the disabled-account message', () => {
    expect(getErrorMessage(new AppError('ignored', 'ACCOUNT_DISABLED', 403))).toBe(
      'Your account is disabled, contact support',
    )
  })

  it('shows clear timeout and rate-limit messages', () => {
    const timeout = Object.assign(new AxiosError('Request timed out'), {
      response: { status: 408, data: {} },
    })
    const rateLimited = Object.assign(new AxiosError('Too many requests'), {
      response: { status: 429, data: {} },
    })

    expect(getErrorMessage(timeout)).toContain('انتهت مهلة الطلب')
    expect(getErrorMessage(rateLimited)).toContain('محاولات كثيرة')
  })
})
