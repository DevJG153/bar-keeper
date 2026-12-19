import { adjustQuantity, needsReorder } from './item'
import type { Item, Unit } from './item'

/**
 * 발주서의 한 줄. 품목 이름과 단위를 그때의 값으로 복사해 둔다.
 * 나중에 재고에서 품목 이름을 고치거나 지워도, 지난 발주 내역은 보낸 그대로 남아야 하기 때문이다.
 */
export type OrderLine = {
  itemId: number
  name: string
  nameKo: string
  unit: Unit
  quantity: number // 주문 수량
}

/** 저장된 발주 한 건 */
export type Order = {
  id: number
  createdAt: string // 발주한 시각 (ISO 문자열)
  lines: OrderLine[]
  receivedAt: string | null // 입고 처리한 시각. 아직 안 들어왔으면 null
  deletedAt: string | null // 삭제한 시각. 삭제하지 않았으면 null (복구할 수 있게 기록은 남긴다)
}

/** 삭제하지 않은 발주인지 */
export function isActiveOrder(order: Order): boolean {
  return order.deletedAt === null
}

/**
 * 작성 중인 발주서에서 사용자가 직접 정한 주문 수량. { 품목 id: 수량 }
 * 0은 "이 품목은 뺀다"는 뜻이다. 여기에 없는 품목은 자동 규칙을 따른다.
 */
export type ChosenQuantities = Record<number, number>

/** 발주는 했지만 아직 입고되지 않은 품목의 id 모음. 삭제한 발주는 세지 않는다 */
export function pendingItemIds(orders: Order[]): Set<number> {
  const ids = new Set<number>()
  for (const order of orders) {
    if (order.receivedAt !== null || !isActiveOrder(order)) continue
    for (const line of order.lines) ids.add(line.itemId)
  }
  return ids
}

/**
 * 작성 중인 발주서의 줄들을 만든다.
 *
 * - 사용자가 수량을 정한 품목은 그 수량을 따른다 (0이면 뺀다).
 * - 정하지 않은 품목은, 발주가 필요하고 아직 입고 대기 중이 아니면 1개로 자동으로 담는다.
 *   입고 대기 중인 품목을 또 담으면 같은 것을 두 번 주문하게 되기 때문이다.
 */
export function buildOrderLines(
  items: Item[],
  chosen: ChosenQuantities,
  pendingIds: Set<number>,
): OrderLine[] {
  const lines: OrderLine[] = []

  for (const item of items) {
    const auto = needsReorder(item) && !pendingIds.has(item.id) ? 1 : 0
    const quantity = chosen[item.id] ?? auto
    if (quantity <= 0) continue

    lines.push({
      itemId: item.id,
      name: item.name,
      nameKo: item.nameKo,
      unit: item.unit,
      quantity,
    })
  }

  return lines.sort((a, b) => displayName(a).localeCompare(displayName(b), 'ko'))
}

/**
 * 저장된 발주를 수정할 때: 한 줄의 주문 수량을 바꾼 새 배열을 돌려준다.
 * 수량이 0 이하이면 그 줄을 뺀다.
 */
export function setLineQuantity(
  lines: OrderLine[],
  itemId: number,
  quantity: number,
): OrderLine[] {
  if (quantity <= 0) return lines.filter((line) => line.itemId !== itemId)
  return lines.map((line) => (line.itemId === itemId ? { ...line, quantity } : line))
}

/**
 * 저장된 발주를 수정할 때: 품목 하나를 1개로 담은 새 배열을 돌려준다.
 * 이미 담긴 품목이면 그대로 돌려준다.
 */
export function addLine(lines: OrderLine[], item: Item): OrderLine[] {
  if (lines.some((line) => line.itemId === item.id)) return lines
  return [
    ...lines,
    { itemId: item.id, name: item.name, nameKo: item.nameKo, unit: item.unit, quantity: 1 },
  ]
}

/** 발주서에 적는 이름. 한글 이름이 있으면 한글, 없으면 영문 이름 */
export function displayName(line: Pick<OrderLine, 'name' | 'nameKo'>): string {
  return line.nameKo || line.name
}

/**
 * 메신저로 보낼 글을 만든다. 매장에서 쓰던 형식 그대로, 한 줄에 "이름 수량단위"를 적는다.
 * 예: "잭다니엘 싱글배럴 1병"
 */
export function formatOrderMessage(lines: OrderLine[]): string {
  return lines.map((line) => `${displayName(line)} ${line.quantity}${line.unit}`).join('\n')
}

/**
 * 입고 처리했을 때 바뀌는 재고 수량을 계산한다.
 * 발주한 품목마다 "지금 수량 + 주문 수량"을 돌려준다. 재고에서 사라진 품목은 건너뛴다.
 */
export function quantitiesAfterReceipt(
  items: Item[],
  lines: OrderLine[],
): { id: number; quantity: number }[] {
  const changes: { id: number; quantity: number }[] = []

  for (const line of lines) {
    const item = items.find((candidate) => candidate.id === line.itemId)
    if (!item) continue
    changes.push({ id: item.id, quantity: adjustQuantity(item.quantity, line.quantity) })
  }

  return changes
}
