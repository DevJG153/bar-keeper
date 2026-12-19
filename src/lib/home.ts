import { itemsToReorder } from './item'
import type { Item } from './item'
import { getKeepingStatus, isStored } from './keeping'
import type { Keeping } from './keeping'
import { isActiveOrder, pendingItemIds } from './order'
import type { Order } from './order'

/** 홈 화면에 보여줄 "오늘 할 일" */
export type HomeSummary = {
  expired: Keeping[] // 기한이 지나 치워야 하는 병. 오래된 순
  expiringSoon: Keeping[] // 기한이 임박한 병. 만료일이 가까운 순
  reorderItems: Item[] // 발주가 필요한 품목
  notOrderedCount: number // 그중 아직 발주하지 않은 품목 수
  pendingOrderCount: number // 입고를 기다리는 발주 건수
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

/** 'YYYY-MM-DD'를 화면에 보여줄 글로 바꾼다. 예: '2026-12-19' → '2026년 12월 19일 토요일' */
export function formatDateLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()]
  return `${year}년 ${month}월 ${day}일 ${weekday}요일`
}

/**
 * 키핑, 재고, 발주 데이터에서 홈 화면의 요약을 만든다.
 * 새로운 규칙은 없고, 각 페이지가 쓰는 판정 함수를 그대로 모아 쓴다.
 * 그래서 홈의 숫자와 각 페이지의 숫자가 어긋나지 않는다.
 * 삭제한 발주는 세지 않는다.
 */
export function summarize(
  keepings: Keeping[],
  items: Item[],
  orders: Order[],
  today: string,
): HomeSummary {
  // 다 마셨거나 폐기한 병은 기한이 지났어도 할 일이 아니다
  const stored = keepings.filter(isStored)
  const withStatus = (status: '만료' | '임박') =>
    stored
      .filter((keeping) => getKeepingStatus(keeping.expiresOn, today) === status)
      // 'YYYY-MM-DD' 문자열은 글자 순서가 곧 날짜 순서다
      .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))

  const reorderItems = itemsToReorder(items)
  const pendingIds = pendingItemIds(orders)

  return {
    expired: withStatus('만료'),
    expiringSoon: withStatus('임박'),
    reorderItems,
    notOrderedCount: reorderItems.filter((item) => !pendingIds.has(item.id)).length,
    pendingOrderCount: orders.filter((order) => isActiveOrder(order) && order.receivedAt === null)
      .length,
  }
}
