import type { SupabaseClient } from '@supabase/supabase-js'
import type { Item, NewItem } from './item'
import { itemToRow, rowToItem } from './itemRow'
import type { ItemRow } from './itemRow'

// 재고 품목을 데이터베이스와 주고받는 코드는 이 파일에만 둔다.

const TABLE = 'items'

/** 모든 재고 품목을 불러온다 */
export async function fetchItems(client: SupabaseClient): Promise<Item[]> {
  const { data, error } = await client.from(TABLE).select('*').order('name')
  if (error) throw new Error(error.message)

  return (data as ItemRow[]).map(rowToItem)
}

/** 새 품목을 저장하고, 데이터베이스가 id를 붙인 결과를 돌려준다 */
export async function insertItem(client: SupabaseClient, item: NewItem): Promise<Item> {
  const { data, error } = await client.from(TABLE).insert(itemToRow(item)).select().single()
  if (error) throw new Error(error.message)

  return rowToItem(data as ItemRow)
}

/**
 * 모든 품목을 지운다. 되돌릴 수 없다.
 * Supabase는 실수로 전체를 지우는 일을 막으려고 조건 없는 delete를 거부한다.
 * 그래서 "id가 0 이상"이라는, 모든 행이 해당하는 조건을 붙인다.
 */
export async function deleteAllItems(client: SupabaseClient): Promise<void> {
  const { error } = await client.from(TABLE).delete().gte('id', 0)
  if (error) throw new Error(error.message)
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
