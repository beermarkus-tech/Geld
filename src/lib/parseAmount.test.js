import { describe, expect, it } from 'vitest'

import { parseAmount } from '../NewBookingSheet'

describe('parseAmount (phone booking form)', () => {
  it('reads German and plain amounts', () => {
    expect(parseAmount('12,50')).toBe(1250)
    expect(parseAmount('-12,5')).toBe(-1250)
    expect(parseAmount('1.234,56')).toBe(123456)
    expect(parseAmount('1.234')).toBe(123400)
    expect(parseAmount('12.50')).toBe(1250)
    expect(parseAmount('7 €')).toBe(700)
  })
  it('rejects non-numbers', () => {
    expect(parseAmount('')).toBe(null)
    expect(parseAmount('-')).toBe(null)
    expect(parseAmount('abc')).toBe(null)
  })
})
