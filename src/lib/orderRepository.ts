import type { SupabaseClient } from '@supabase/supabase-js'
import type { Order, OrderLine } from './order'

// 발주 내역을 데이터베이스와 주고받는 코드는 이 파일에만 둔다.

const TABLE = 'orders'

/** 데이터베이스 orders 테이블의 한 행. lines는 jsonb 열이라 배열 그대로 오간다 */
type OrderRow = {
  id: number
  lines: OrderLine[]
  received_at: string | null
  created_at: string
}

function rowToOrder(row: OrderRow): Order {
  return {
    id: row.id,
    createdAt: row.created_at,
    lines: row.lines,
    receivedAt: row.received_at,
  }
}

/** 모든 발주 내역을 최근 것부터 불러온다 */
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

/** 발주 한 건에 입고 시각을 적는다 */
export async function markOrderReceived(client: SupabaseClient, id: number): Promise<Order> {
  const { data, error } = await client
    .from(TABLE)
    .update({ received_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)

  return rowToOrder(data as OrderRow)
}
