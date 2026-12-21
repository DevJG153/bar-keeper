import { describe, expect, it } from 'vitest'
import { itemToRow, rowToItem } from './itemRow'

const row = {
  id: 3,
  category: '리큐르·베이스',
  name: 'Campari',
  name_ko: '캄파리',
  unit: '병',
  quantity: 2,
  min_quantity: 1,
  supplier: '거래처A',
}

describe('rowToItem', () => {
  it('데이터베이스 행을 앱에서 쓰는 모양으로 바꾼다', () => {
    expect(rowToItem(row)).toEqual({
      id: 3,
      category: '리큐르·베이스',
      name: 'Campari',
      nameKo: '캄파리',
      unit: '병',
      quantity: 2,
      minQuantity: 1,
      supplier: '거래처A',
    })
  })

  it('정해지지 않은 단위는 "개"로 본다', () => {
    expect(rowToItem({ ...row, unit: '상자' }).unit).toBe('개')
  })

  it('정해지지 않은 분류는 "리큐르·베이스"로 본다', () => {
    expect(rowToItem({ ...row, category: '기타' }).category).toBe('리큐르·베이스')
  })
})

describe('itemToRow', () => {
  it('넘겨받은 항목만 데이터베이스 열 이름으로 옮긴다', () => {
    expect(itemToRow({ quantity: 4 })).toEqual({ quantity: 4 })
    expect(itemToRow({ nameKo: '캄파리' })).toEqual({ name_ko: '캄파리' })
    expect(itemToRow({ minQuantity: 2, supplier: '거래처B', category: '꼬냑' })).toEqual({
      min_quantity: 2,
      supplier: '거래처B',
      category: '꼬냑',
    })
  })
})
