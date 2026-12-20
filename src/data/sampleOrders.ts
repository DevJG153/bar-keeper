import type { Order } from '../lib/order'
import { sampleItems } from './sampleItems'

/**
 * 체험 모드용 발주 내역.
 *
 * 어제 발주해서 아직 들어오지 않은 발주 한 건을 넣어 둔다.
 * 재고가 모자란 품목 중 일부만 담겨 있어서, "입고 대기 중"과 "아직 발주하지 않음"을 함께 볼 수 있다.
 */

// 발주에 담을 품목: [영문 이름, 주문 수량]
const ORDERED: [string, number][] = [
  ['Balvenie 12', 2],
  ['Lime Juice', 3],
]

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** 지금 시각을 받아 체험 모드의 발주 내역을 만든다 */
export function buildSampleOrders(now: Date): Order[] {
  const lines = ORDERED.flatMap(([name, quantity]) => {
    const item = sampleItems.find((candidate) => candidate.name === name)
    if (!item) return []
    return [{ itemId: item.id, name: item.name, nameKo: item.nameKo, unit: item.unit, quantity }]
  })

  return [
    {
      id: 1,
      createdAt: new Date(now.getTime() - MS_PER_DAY).toISOString(),
      lines,
      receivedAt: null,
      deletedAt: null,
    },
  ]
}
