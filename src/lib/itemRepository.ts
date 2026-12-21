import type { SupabaseClient } from '@supabase/supabase-js'
import type { Item, NewItem } from './item'
import { itemToRow, rowToItem } from './itemRow'
import type { ItemRow } from './itemRow'

// 재고 품목을 데이터베이스와 주고받는 코드는 이 파일에만 둔다.
//
// 품목은 실제로 지우지 않는다. 지운 시각(deleted_at)만 적어 두고 목록에서 숨긴다.
// 그래서 실수로 전부 지워도 복구할 수 있다. (키핑의 소진·폐기 처리와 같은 방식)

const TABLE = 'items'

/** 지우지 않은 재고 품목을 모두 불러온다 */
export async function fetchItems(client: SupabaseClient): Promise<Item[]> {
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .is('deleted_at', null)
    .order('name')
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}

/** 지운 품목을 최근에 지운 것부터 불러온다 */
export async function fetchDeletedItems(client: SupabaseClient): Promise<Item[]> {
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false })
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}

/** 새 품목을 저장하고, 데이터베이스가 id를 붙인 결과를 돌려준다 */
export async function insertItem(client: SupabaseClient, item: NewItem): Promise<Item> {
  const { data, error } = await client.from(TABLE).insert(itemToRow(item)).select().single()
  if (error) throw new Error(error.message)

  return rowToItem(data as ItemRow)
}

/** 품목 하나에서 넘겨받은 항목만 바꾼다 */
export async function updateItem(
  client: SupabaseClient,
  id: number,
  changes: Partial<NewItem>,
): Promise<Item> {
  const { data, error } = await client
    .from(TABLE)
    .update(itemToRow(changes))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)

  return rowToItem(data as ItemRow)
}

/**
 * 기본 품목을 자기 매장에 복사하고, 새로 생긴 품목을 돌려준다.
 * 복사는 데이터베이스 함수(supabase/defaults.sql)가 한 번에 한다.
 */
export async function loadDefaultItems(client: SupabaseClient): Promise<Item[]> {
  const { data, error } = await client.rpc('load_default_items')
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}

/** 지금 보이는 품목 전부에 지운 시각을 적는다. 지운 품목을 돌려준다 */
export async function softDeleteAllItems(client: SupabaseClient): Promise<Item[]> {
  const { data, error } = await client
    .from(TABLE)
    .update({ deleted_at: new Date().toISOString() })
    .is('deleted_at', null)
    .select()
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}

/** 넘겨받은 id의 품목만 지운 시각을 비워 되살린다. 되살린 품목을 돌려준다 */
export async function restoreItems(client: SupabaseClient, ids: number[]): Promise<Item[]> {
  const { data, error } = await client
    .from(TABLE)
    .update({ deleted_at: null })
    .in('id', ids)
    .select()
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}
