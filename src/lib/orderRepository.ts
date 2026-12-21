import type { SupabaseClient } from '@supabase/supabase-js'
import type { Order, OrderLine } from './order'

// 발주 내역을 데이터베이스와 주고받는 코드는 이 파일에만 둔다.
//
// 발주는 실제로 지우지 않는다. 지운 시각(deleted_at)만 적어 두고, 화면에서 따로 보여준다.
// 그래서 잘못 삭제한 발주를 복구할 수 있다.

const TABLE = 'orders'

/** 데이터베이스 orders 테이블의 한 행. lines는 jsonb 열이라 배열 그대로 오간다 */
type OrderRow = {
  id: number
  lines: OrderLine[]
  received_at: string | null
  deleted_at: string | null
  created_at: string
}

function rowToOrder(row: OrderRow): Order {
  return {
    id: row.id,
    createdAt: row.created_at,
    lines: row.lines,
    receivedAt: row.received_at,
    deletedAt: row.deleted_at,
  }
}

/** 삭제한 것을 포함해 모든 발주를 최근 것부터 불러온다 */
export async function fetchOrders(client: SupabaseClient): Promise<Order[]> {
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)

  return (data as OrderRow[]).map(rowToOrder)
}

/** 새 발주를 저장한다 */
export async function insertOrder(client: SupabaseClient, lines: OrderLine[]): Promise<Order> {
  const { data, error } = await client.from(TABLE).insert({ lines }).select().single()
  if (error) throw new Error(error.message)

  return rowToOrder(data as OrderRow)
}

// 발주 한 건의 열 일부를 바꾸고, 바뀐 결과를 돌려준다. 아래 함수들이 함께 쓴다
async function updateOrder(
  client: SupabaseClient,
  id: number,
  changes: Partial<Omit<OrderRow, 'id' | 'created_at'>>,
): Promise<Order> {
  const { data, error } = await client.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw new Error(error.message)

  return rowToOrder(data as OrderRow)
}

/** 발주 한 건의 품목 목록을 바꾼다 */
export function updateOrderLines(client: SupabaseClient, id: number, lines: OrderLine[]) {
  return updateOrder(client, id, { lines })
}

/**
 * 발주 한 건을 입고 처리한다: 입고 시각을 적고, 발주한 품목의 재고 수량을 올린다.
 * 두 가지를 데이터베이스 함수(supabase/receive.sql) 하나가 한 트랜잭션으로 처리한다.
 * 요청을 따로 보내면 중간에 실패했을 때 "입고 완료인데 재고는 그대로"인 상태가 남기 때문이다.
 */
export async function receiveOrder(client: SupabaseClient, id: number): Promise<Order> {
  const { data, error } = await client.rpc('receive_order', { p_order_id: id })
  if (error) throw new Error(error.message)

  return rowToOrder(data as OrderRow)
}

/** 발주 한 건을 지운다. 행을 없애지 않고 지운 시각만 적는다 */
export function softDeleteOrder(client: SupabaseClient, id: number) {
  return updateOrder(client, id, { deleted_at: new Date().toISOString() })
}

/** 지운 발주 한 건을 되살린다 */
export function restoreOrder(client: SupabaseClient, id: number) {
  return updateOrder(client, id, { deleted_at: null })
}
