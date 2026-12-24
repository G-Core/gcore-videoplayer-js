import { describe, expect, it } from 'vitest'

import { toFiniteNumber } from '../numeric.js'

describe('toFiniteNumber', () => {
  it('returns the value when it is already a finite number', () => {
    expect(toFiniteNumber(1280)).toBe(1280)
    expect(toFiniteNumber(0)).toBe(0)
  })
  it('falls back to 0 by default for non-numeric values', () => {
    expect(toFiniteNumber('0"><img src=x onerror=alert(1)>')).toBe(0)
    expect(toFiniteNumber(undefined)).toBe(0)
    expect(toFiniteNumber(null)).toBe(0)
    expect(toFiniteNumber(NaN)).toBe(0)
    expect(toFiniteNumber(Infinity)).toBe(0)
  })
  it('uses the provided fallback', () => {
    expect(toFiniteNumber('not a number', -1)).toBe(-1)
  })
})
