import { describe, expect, it } from 'vitest'
import { formatDateLabel, summarize } from './home'
import type { Item } from './item'
import type { ClosedReason, Keeping } from './keeping'
import type { Order } from './order'

const TODAY = '2026-12-19'

const keeping = (
  id: number,
  expiresOn: string,
  closedAs: ClosedReason | null = null,
): Keeping => ({
  id,
  customerName: '김테스트',
  phoneLast4: '0000',
  liquor: '테스트 위스키',
  keptOn: '2026-10-01',
  expiresOn,
  staff: '담당자A',
  location: 'A-1',
  closedAs,
})

const item = (id: number, quantity: number): Item => ({
  id,
  category: '리큐르·베이스',
  name: `Item ${id}`,
  nameKo: `품목${id}`,
  unit: '병',
  quantity,
  minQuantity: 1,
  supplier: '',
})

const order = (id: number, itemIds: number[], changes: Partial<Order> = {}): Order => ({
  id,
  createdAt: '2026-12-18T10:00:00Z',
  lines: itemIds.map((itemId) => ({ itemId, name: '', nameKo: '', unit: '병', quantity: 1 })),
  receivedAt: null,
  deletedAt: null,
  ...changes,
})

const ids = (list: { id: number }[]) => list.map((entry) => entry.id)

describe('formatDateLabel', () => {
  it('날짜를 요일과 함께 한글로 적는다', () => {
    expect(formatDateLabel('2026-12-19')).toBe('2026년 12월 19일 토요일')
    expect(formatDateLabel('2027-01-03')).toBe('2027년 1월 3일 일요일')
  })
})

describe('summarize - 키핑', () => {
  it('보관 중인 병을 만료와 임박으로 나눈다', () => {
    const keepings = [
      keeping(1, '2026-12-18'), // 어제 만료
      keeping(2, '2026-12-19'), // 오늘까지 → 임박
      keeping(3, '2026-12-26'), // 7일 남음 → 임박
      keeping(4, '2026-12-27'), // 8일 남음 → 정상
    ]

    const summary = summarize(keepings, [], [], TODAY)

    expect(ids(summary.expired)).toEqual([1])
    expect(ids(summary.expiringSoon)).toEqual([2, 3])
  })

  it('소진·폐기 처리한 병은 기한이 지났어도 넣지 않는다', () => {
    const keepings = [keeping(1, '2026-11-01', '소진'), keeping(2, '2026-11-01', '폐기')]

    const summary = summarize(keepings, [], [], TODAY)

    expect(summary.expired).toEqual([])
    expect(summary.expiringSoon).toEqual([])
  })

  it('만료일이 빠른 순서로 정렬한다', () => {
    const keepings = [keeping(1, '2026-12-10'), keeping(2, '2026-11-30'), keeping(3, '2026-12-05')]

    expect(ids(summarize(keepings, [], [], TODAY).expired)).toEqual([2, 3, 1])
  })
})

describe('summarize - 재고와 발주', () => {
  // 1번과 2번은 발주 필요(1 이하), 3번은 충분
  const items = [item(1, 1), item(2, 0), item(3, 5)]

  it('발주가 필요한 품목을 모은다', () => {
    const summary = summarize([], items, [], TODAY)

    expect(ids(summary.reorderItems)).toEqual([1, 2])
    expect(summary.notOrderedCount).toBe(2)
    expect(summary.pendingOrderCount).toBe(0)
  })

  it('이미 발주해서 입고를 기다리는 품목은 "아직 발주하지 않은 품목"에서 뺀다', () => {
    const summary = summarize([], items, [order(1, [1])], TODAY)

    expect(ids(summary.reorderItems)).toEqual([1, 2]) // 재고는 여전히 부족하다
    expect(summary.notOrderedCount).toBe(1)
    expect(summary.pendingOrderCount).toBe(1)
  })

  it('입고가 끝난 발주와 삭제한 발주는 세지 않는다', () => {
    const orders = [
      order(1, [1], { receivedAt: '2026-12-19T09:00:00Z' }),
      order(2, [2], { deletedAt: '2026-12-19T09:00:00Z' }),
    ]

    const summary = summarize([], items, orders, TODAY)

    expect(summary.notOrderedCount).toBe(2)
    expect(summary.pendingOrderCount).toBe(0)
  })
})
