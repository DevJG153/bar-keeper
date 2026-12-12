import { describe, expect, it } from 'vitest'
import { calcExpiryDate } from './keeping'

describe('calcExpiryDate', () => {
  it('키핑일로부터 2개월 뒤 같은 날짜를 돌려준다', () => {
    expect(calcExpiryDate('2026-03-10')).toBe('2026-05-10')
  })

  it('해가 바뀌는 경우도 계산한다', () => {
    expect(calcExpiryDate('2026-12-12')).toBe('2027-02-12')
  })
})
