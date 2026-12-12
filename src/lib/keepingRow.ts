import type { ClosedReason, Keeping, NewKeeping } from './keeping'

/**
 * 데이터베이스 keepings 테이블의 한 행.
 * 데이터베이스는 이름을 customer_name 처럼 밑줄로 쓰고,
 * 자바스크립트는 customerName 처럼 쓰는 것이 관례라서 둘 사이를 바꿔 주는 함수가 필요하다.
 */
export type KeepingRow = {
  id: number
  customer_name: string
  phone_last4: string
  liquor: string
  kept_on: string
  expires_on: string
  staff: string
  location: string
  closed_as: string | null
}

/** 데이터베이스 행 → 앱에서 쓰는 Keeping */
export function rowToKeeping(row: KeepingRow): Keeping {
  return {
    id: row.id,
    customerName: row.customer_name,
    phoneLast4: row.phone_last4,
    liquor: row.liquor,
    keptOn: row.kept_on,
    expiresOn: row.expires_on,
    staff: row.staff,
    location: row.location,
    closedAs: toClosedReason(row.closed_as),
  }
}

/** 새로 등록할 병 → 데이터베이스에 넣을 행 (id와 closed_as는 데이터베이스가 채운다) */
export function newKeepingToRow(keeping: NewKeeping): Omit<KeepingRow, 'id' | 'closed_as'> {
  return {
    customer_name: keeping.customerName,
    phone_last4: keeping.phoneLast4,
    liquor: keeping.liquor,
    kept_on: keeping.keptOn,
    expires_on: keeping.expiresOn,
    staff: keeping.staff,
    location: keeping.location,
  }
}

// 데이터베이스에서 온 문자열이 정해진 값일 때만 받아들인다
function toClosedReason(value: string | null): ClosedReason | null {
  return value === '소진' || value === '폐기' ? value : null
}
