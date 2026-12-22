import { describe, expect, it } from 'vitest'
import {
  calcExpiryDate,
  formatDaysLeft,
  formatShortDate,
  getKeepingStatus,
  isStored,
  isValidDateString,
  searchByCustomer,
} from './keeping'
import type { Keeping } from './keeping'

describe('searchByCustomer', () => {
  const make = (id: number, customerName: string): Keeping => ({
    id,
    customerName,
    phoneLast4: '0000',
    liquor: '테스트 위스키',
    keptOn: '2026-01-01',
    expiresOn: '2026-03-01',
    staff: '담당자A',
    location: 'A-1',
    closedAs: null,
  })
  const keepings = [make(1, '김테스트'), make(2, '이테스트'), make(3, '김가짜'), make(4, 'Tester Kim')]

  it('이름에 검색어가 들어 있는 병만 돌려준다', () => {
    expect(searchByCustomer(keepings, '김').map((k) => k.id)).toEqual([1, 3])
    expect(searchByCustomer(keepings, '테스트').map((k) => k.id)).toEqual([1, 2])
  })

  it('검색어가 비어 있거나 공백뿐이면 전부 돌려준다', () => {
    expect(searchByCustomer(keepings, '')).toHaveLength(4)
    expect(searchByCustomer(keepings, '   ')).toHaveLength(4)
  })

  it('앞뒤 공백과 영문 대소문자를 무시한다', () => {
    expect(searchByCustomer(keepings, ' 이테스트 ').map((k) => k.id)).toEqual([2])
    expect(searchByCustomer(keepings, 'kim').map((k) => k.id)).toEqual([4])
  })

  it('맞는 병이 없으면 빈 배열을 돌려준다', () => {
    expect(searchByCustomer(keepings, '박')).toEqual([])
  })
})

describe('isValidDateString', () => {
  it('YYYY-MM-DD 형식의 실제 날짜는 통과한다', () => {
    expect(isValidDateString('2026-12-12')).toBe(true)
    expect(isValidDateString('2028-02-29')).toBe(true) // 윤년
  })

  it('연도가 4자리가 아니면 거른다', () => {
    expect(isValidDateString('202610-12-12')).toBe(false)
    expect(isValidDateString('26-12-12')).toBe(false)
  })

  it('없는 날짜나 빈 값은 거른다', () => {
    expect(isValidDateString('2027-02-29')).toBe(false) // 윤년이 아님
    expect(isValidDateString('2026-13-01')).toBe(false)
    expect(isValidDateString('')).toBe(false)
  })
})

describe('isStored', () => {
  const base: Keeping = {
    id: 1,
    customerName: '김테스트',
    phoneLast4: '0001',
    liquor: '테스트 위스키',
    keptOn: '2026-01-01',
    expiresOn: '2026-03-01',
    staff: '담당자A',
    location: 'A-1',
    closedAs: null,
  }

  it('종료 사유가 없으면 보관 중이다', () => {
    expect(isStored(base)).toBe(true)
  })

  it('손님이 다 마셨거나 폐기한 병은 보관 중이 아니다', () => {
    expect(isStored({ ...base, closedAs: '소진' })).toBe(false)
    expect(isStored({ ...base, closedAs: '폐기' })).toBe(false)
  })
})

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

describe('라벨에 적는 기한', () => {
  it('남은 날, 당일, 지난 날을 구분해 적는다', () => {
    expect(formatDaysLeft('2026-12-26', '2026-12-22')).toBe('4일 남음')
    expect(formatDaysLeft('2026-12-22', '2026-12-22')).toBe('오늘까지')
    expect(formatDaysLeft('2026-12-13', '2026-12-22')).toBe('9일 지남')
  })

  it('해가 바뀌어도 날짜 수를 맞게 센다', () => {
    expect(formatDaysLeft('2027-01-02', '2026-12-30')).toBe('3일 남음')
  })

  it('월과 일만 짧게 적는다', () => {
    expect(formatShortDate('2027-02-08')).toBe('02.08')
  })
})
