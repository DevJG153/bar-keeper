import { describe, expect, it } from 'vitest'
import { calcExpiryDate, getKeepingStatus } from './keeping'

describe('getKeepingStatus', () => {
  // 만료일이 2027-02-12인 병을 기준으로 "오늘"만 바꿔 가며 확인한다
  const expiryDate = '2027-02-12'

  it('만료일까지 8일 이상 남았으면 정상', () => {
    expect(getKeepingStatus(expiryDate, '2027-01-01')).toBe('정상')
    expect(getKeepingStatus(expiryDate, '2027-02-04')).toBe('정상') // 8일 전
  })

  it('만료일까지 7일 이하로 남았으면 임박', () => {
    expect(getKeepingStatus(expiryDate, '2027-02-05')).toBe('임박') // 7일 전
    expect(getKeepingStatus(expiryDate, '2027-02-11')).toBe('임박') // 1일 전
  })

  it('만료일 당일은 아직 임박', () => {
    expect(getKeepingStatus(expiryDate, '2027-02-12')).toBe('임박')
  })

  it('만료일이 지나면 만료', () => {
    expect(getKeepingStatus(expiryDate, '2027-02-13')).toBe('만료') // 1일 지남
    expect(getKeepingStatus(expiryDate, '2027-06-01')).toBe('만료')
  })
})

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
