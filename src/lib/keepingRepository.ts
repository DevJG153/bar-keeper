import type { SupabaseClient } from '@supabase/supabase-js'
import type { ClosedReason, Keeping, NewKeeping } from './keeping'
import { newKeepingToRow, rowToKeeping } from './keepingRow'
import type { KeepingRow } from './keepingRow'

// 데이터베이스와 주고받는 코드는 이 파일에만 둔다.
// 화면 코드는 여기 함수만 부르고, 테이블 이름이나 열 이름은 몰라도 된다.

const TABLE = 'keepings'

/** 모든 키핑 기록을 불러온다 */
export async function fetchKeepings(client: SupabaseClient): Promise<Keeping[]> {
  const { data, error } = await client.from(TABLE).select('*').order('expires_on')
  if (error) throw new Error(error.message)

  return (data as KeepingRow[]).map(rowToKeeping)
}

/** 새 병을 저장하고, 데이터베이스가 id를 붙인 결과를 돌려준다 */
export async function insertKeeping(client: SupabaseClient, keeping: NewKeeping): Promise<Keeping> {
  const { data, error } = await client
    .from(TABLE)
    .insert(newKeepingToRow(keeping))
    .select()
    .single()
  if (error) throw new Error(error.message)

  return rowToKeeping(data as KeepingRow)
}

/** 병 하나의 종료 사유를 바꾼다. null을 넘기면 보관 중으로 되돌린다 */
export async function updateClosedAs(
  client: SupabaseClient,
  id: number,
  closedAs: ClosedReason | null,
): Promise<Keeping> {
  const { data, error } = await client
    .from(TABLE)
    .update({ closed_as: closedAs })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)

  return rowToKeeping(data as KeepingRow)
}
