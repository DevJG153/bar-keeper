import { describe, expect, it } from 'vitest'
import { summarize } from '../lib/home'
import { addDays, getKeepingStatus, isStored } from '../lib/keeping'
import { sampleItems } from './sampleItems'
import { buildSampleKeepings } from './sampleKeepings'
import { buildSampleOrders } from './sampleOrders'

describe('addDays', () => {
  it('달과 해가 넘어가도 날짜를 맞게 더한다', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
    expect(addDays('2026-12-20', 0)).toBe('2026-12-20')
  })
})

describe('체험 모드 샘플 데이터', () => {
  // 달의 길이가 달라도(2월, 연말 등) 같은 결과가 나오는지 1년 동안 하루씩 확인한다
  it('어느 날에 열어도 보관 중인 병이 만료 2, 임박 2, 정상 2병이다', () => {
    for (let offset = 0; offset < 366; offset++) {
      const today = addDays('2026-12-20', offset)
      const statuses = buildSampleKeepings(today)
        .filter(isStored)
        .map((keeping) => getKeepingStatus(keeping.expiresOn, today))

      expect(statuses, today).toEqual(['만료', '만료', '임박', '임박', '정상', '정상'])
    }
  })

  it('id가 겹치지 않는다', () => {
    const ids = buildSampleKeepings('2026-12-20').map((keeping) => keeping.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('홈 화면의 세 카드에 모두 할 일이 보인다', () => {
    const today = '2026-12-20'
    const summary = summarize(
      buildSampleKeepings(today),
      sampleItems,
      buildSampleOrders(new Date('2026-12-20T12:00:00')),
      today,
    )

    expect(summary.expired).toHaveLength(2)
    expect(summary.expiringSoon).toHaveLength(2)
    expect(summary.reorderItems).toHaveLength(5)
    expect(summary.pendingOrderCount).toBe(1)
    // 모자란 5품목 중 2품목은 이미 발주했다
    expect(summary.notOrderedCount).toBe(3)
  })
})
