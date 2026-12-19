import { describe, expect, it } from 'vitest'
import type { Item } from './item'
import {
  addLine,
  setLineQuantity,
  buildOrderLines,
  formatOrderMessage,
  pendingItemIds,
  quantitiesAfterReceipt,
} from './order'
import type { Order, OrderLine } from './order'

const item = (id: number, name: string, nameKo: string, quantity: number): Item => ({
  id,
  category: '칵테일용 주류',
  name,
  nameKo,
  unit: '병',
  quantity,
  minQuantity: 1,
  supplier: '',
})

// 캄파리와 아사히는 발주 필요(1 이하), 미도리는 충분
const items = [
  item(1, 'Campari', '캄파리', 1),
  item(2, 'Midori', '미도리', 3),
  item(3, 'Asahi', '아사히', 0),
]

const line = (itemId: number, nameKo: string, quantity: number): OrderLine => ({
  itemId,
  name: '',
  nameKo,
  unit: '병',
  quantity,
})

const names = (lines: OrderLine[]) => lines.map((l) => `${l.nameKo} ${l.quantity}`)

describe('buildOrderLines', () => {
  it('발주가 필요한 품목을 1개씩 자동으로 담는다', () => {
    expect(names(buildOrderLines(items, {}, new Set()))).toEqual(['아사히 1', '캄파리 1'])
  })

  it('사용자가 정한 수량을 따르고, 0으로 정한 품목은 뺀다', () => {
    const lines = buildOrderLines(items, { 1: 0, 3: 6 }, new Set())
    expect(names(lines)).toEqual(['아사히 6'])
  })

  it('발주가 필요하지 않은 품목도 직접 담을 수 있다', () => {
    const lines = buildOrderLines(items, { 2: 2 }, new Set())
    expect(names(lines)).toEqual(['미도리 2', '아사히 1', '캄파리 1'])
  })

  it('입고 대기 중인 품목은 자동으로 담지 않는다', () => {
    expect(names(buildOrderLines(items, {}, new Set([3])))).toEqual(['캄파리 1'])
  })

  it('입고 대기 중이어도 직접 담으면 담긴다', () => {
    expect(names(buildOrderLines(items, { 3: 2 }, new Set([3])))).toEqual(['아사히 2', '캄파리 1'])
  })
})

describe('formatOrderMessage', () => {
  it('한 줄에 "이름 수량단위"를 적는다', () => {
    const lines = [line(1, '잭다니엘 싱글배럴', 1), line(2, '캄파리', 2)]
    expect(formatOrderMessage(lines)).toBe('잭다니엘 싱글배럴 1병\n캄파리 2병')
  })

  it('한글 이름이 없으면 영문 이름을 쓴다', () => {
    const lines: OrderLine[] = [{ itemId: 1, name: 'Campari', nameKo: '', unit: '병', quantity: 1 }]
    expect(formatOrderMessage(lines)).toBe('Campari 1병')
  })
})

describe('setLineQuantity', () => {
  const lines = [line(1, '캄파리', 1), line(3, '아사히', 6)]

  it('한 줄의 수량만 바꾼다', () => {
    expect(names(setLineQuantity(lines, 1, 2))).toEqual(['캄파리 2', '아사히 6'])
  })

  it('수량이 0이면 그 줄을 뺀다', () => {
    expect(names(setLineQuantity(lines, 1, 0))).toEqual(['아사히 6'])
  })

  it('원본 배열은 바꾸지 않는다', () => {
    setLineQuantity(lines, 1, 5)
    expect(names(lines)).toEqual(['캄파리 1', '아사히 6'])
  })
})

describe('addLine', () => {
  it('품목을 1개로 담는다', () => {
    expect(names(addLine([line(1, '캄파리', 2)], items[1]))).toEqual(['캄파리 2', '미도리 1'])
  })

  it('이미 담긴 품목은 다시 담지 않는다', () => {
    expect(names(addLine([line(1, '캄파리', 2)], items[0]))).toEqual(['캄파리 2'])
  })
})

describe('pendingItemIds', () => {
  const order = (id: number, lines: OrderLine[], extra: Partial<Order> = {}): Order => ({
    id,
    createdAt: '2026-12-01T10:00:00Z',
    lines,
    receivedAt: null,
    deletedAt: null,
    ...extra,
  })

  it('아직 입고되지 않은 발주의 품목만 모은다', () => {
    const orders = [
      order(1, [line(1, '캄파리', 1)]),
      order(2, [line(3, '아사히', 6)], { receivedAt: '2026-12-03T10:00:00Z' }),
    ]
    expect([...pendingItemIds(orders)]).toEqual([1])
  })

  it('삭제한 발주의 품목은 세지 않는다', () => {
    const orders = [
      order(1, [line(1, '캄파리', 1)], { deletedAt: '2026-12-02T10:00:00Z' }),
      order(2, [line(3, '아사히', 6)]),
    ]
    expect([...pendingItemIds(orders)]).toEqual([3])
  })
})

describe('quantitiesAfterReceipt', () => {
  it('지금 수량에 주문 수량을 더한다', () => {
    const changes = quantitiesAfterReceipt(items, [line(1, '캄파리', 2), line(3, '아사히', 6)])
    expect(changes).toEqual([
      { id: 1, quantity: 3 },
      { id: 3, quantity: 6 },
    ])
  })

  it('재고에서 사라진 품목은 건너뛴다', () => {
    expect(quantitiesAfterReceipt(items, [line(99, '없는 품목', 1)])).toEqual([])
  })
})
