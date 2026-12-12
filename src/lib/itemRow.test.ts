import { describe, expect, it } from 'vitest'
import { itemToRow, rowToItem } from './itemRow'

describe('rowToItem', () => {
  it('데이터베이스 행을 앱에서 쓰는 모양으로 바꾼다', () => {
    const row = { id: 3, name: '라임', unit: '개', quantity: 12, min_quantity: 10, supplier: '거래처A' }
    expect(rowToItem(row)).toEqual({
      id: 3,
      name: '라임',
      unit: '개',
      quantity: 12,
      minQuantity: 10,
      supplier: '거래처A',
    })
  })

  it('정해지지 않은 단위는 "개"로 본다', () => {
    const row = { id: 1, name: '라임', unit: '상자', quantity: 1, min_quantity: 0, supplier: '' }
    expect(rowToItem(row).unit).toBe('개')
  })
})

describe('itemToRow', () => {
  it('넘겨받은 항목만 데이터베이스 열 이름으로 옮긴다', () => {
    expect(itemToRow({ quantity: 4 })).toEqual({ quantity: 4 })
    expect(itemToRow({ minQuantity: 2, supplier: '거래처B' })).toEqual({
      min_quantity: 2,
      supplier: '거래처B',
    })
  })
})
