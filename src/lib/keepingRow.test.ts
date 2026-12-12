import { describe, expect, it } from 'vitest'
import { newKeepingToRow, rowToKeeping } from './keepingRow'
import type { KeepingRow } from './keepingRow'

const row: KeepingRow = {
  id: 2,
  customer_name: '이테스트',
  phone_last4: '0002',
  liquor: '러셀 싱글배럴',
  kept_on: '2026-03-26',
  expires_on: '2026-05-05',
  staff: '담당자B',
  location: 'A-2',
  closed_as: '소진',
}

describe('rowToKeeping', () => {
  it('데이터베이스 행을 앱에서 쓰는 모양으로 바꾼다', () => {
    expect(rowToKeeping(row)).toEqual({
      id: 2,
      customerName: '이테스트',
      phoneLast4: '0002',
      liquor: '러셀 싱글배럴',
      keptOn: '2026-03-26',
      expiresOn: '2026-05-05',
      staff: '담당자B',
      location: 'A-2',
      closedAs: '소진',
    })
  })

  it('보관 중인 병은 closedAs가 null이다', () => {
    expect(rowToKeeping({ ...row, closed_as: null }).closedAs).toBeNull()
  })

  it('정해지지 않은 종료 사유는 null로 본다', () => {
    expect(rowToKeeping({ ...row, closed_as: '분실' }).closedAs).toBeNull()
  })
})

describe('newKeepingToRow', () => {
  it('새 병을 데이터베이스 행 모양으로 바꾼다 (id와 closed_as는 넣지 않는다)', () => {
    const result = newKeepingToRow({
      customerName: '이테스트',
      phoneLast4: '0002',
      liquor: '러셀 싱글배럴',
      keptOn: '2026-03-26',
      expiresOn: '2026-05-05',
      staff: '담당자B',
      location: 'A-2',
    })

    expect(result).toEqual({
      customer_name: '이테스트',
      phone_last4: '0002',
      liquor: '러셀 싱글배럴',
      kept_on: '2026-03-26',
      expires_on: '2026-05-05',
      staff: '담당자B',
      location: 'A-2',
    })
  })
})
