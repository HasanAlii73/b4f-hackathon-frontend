import { describe, expect, it } from 'vitest'
import { validateReason } from './reasonValidation'

describe('validateReason', () => {
  it('accepts trimmed reasons from 5 through 300 characters', () => {
    expect(validateReason('valid reason')).toBeNull()
    expect(validateReason(` ${'a'.repeat(300)} `)).toBeNull()
  })

  it('rejects whitespace-only, short, and overlong reasons', () => {
    expect(validateReason('     ')).not.toBeNull()
    expect(validateReason('four')).not.toBeNull()
    expect(validateReason('a'.repeat(301))).not.toBeNull()
  })
})
