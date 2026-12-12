import { describe, expect, it } from 'vitest'
import { calcExpiryDate } from './keeping'

describe('calcExpiryDate', () => {
  it('키핑일로부터 2개월 뒤 같은 날짜를 돌려준다', () => {
    expect(calcExpiryDate('2026-03-10')).toBe('2026-05-10')
  })

  it('해가 바뀌는 경우도 계산한다', () => {
    expect(calcExpiryDate('2026-12-12')).toBe('2027-02-12')
  })

  it('2개월 뒤에 같은 날짜가 없으면 그 달의 마지막 날로 맞춘다', () => {
    // 2027년 2월은 28일까지 있다
    expect(calcExpiryDate('2026-12-31')).toBe('2027-02-28')
    // 9월은 30일까지 있다
    expect(calcExpiryDate('2026-07-31')).toBe('2026-09-30')
  })

  it('윤년 2월은 29일로 맞춘다', () => {
    // 2028년은 윤년
    expect(calcExpiryDate('2027-12-31')).toBe('2028-02-29')
  })
})
