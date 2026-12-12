import { describe, expect, it } from 'vitest'
import {
  adjustQuantity,
  filterByCategory,
  itemsToReorder,
  needsReorder,
  parseQuantity,
  sortForDisplay,
} from './item'
import type { Category, Item } from './item'

const make = (
  id: number,
  name: string,
  quantity: number,
  minQuantity: number,
  category: Category = '칵테일용 주류',
): Item => ({
  id,
  category,
  name,
  unit: '병',
  quantity,
  minQuantity,
  supplier: '',
})

describe('needsReorder', () => {
  it('현재 수량이 기준 수량보다 많으면 발주가 필요 없다', () => {
    expect(needsReorder(make(1, 'Campari', 5, 2))).toBe(false)
  })

  it('현재 수량이 기준 수량과 같으면 발주가 필요하다', () => {
    expect(needsReorder(make(1, 'Campari', 2, 2))).toBe(true)
  })

  it('현재 수량이 기준 수량보다 적으면 발주가 필요하다', () => {
    expect(needsReorder(make(1, 'Campari', 0, 2))).toBe(true)
  })
})

describe('itemsToReorder', () => {
  it('발주가 필요한 품목만 돌려준다', () => {
    const items = [make(1, 'Campari', 5, 2), make(2, 'Midori', 3, 10), make(3, 'Malibu', 6, 6)]
    expect(itemsToReorder(items).map((item) => item.id)).toEqual([2, 3])
  })
})

describe('filterByCategory', () => {
  const items = [
    make(1, 'Campari', 5, 2, '칵테일용 주류'),
    make(2, 'Test Single Malt', 3, 1, '싱글몰트 위스키'),
    make(3, 'Midori', 1, 1, '칵테일용 주류'),
  ]

  it('고른 분류의 품목만 돌려준다', () => {
    expect(filterByCategory(items, '싱글몰트 위스키').map((item) => item.id)).toEqual([2])
    expect(filterByCategory(items, '칵테일용 주류').map((item) => item.id)).toEqual([1, 3])
  })

  it('전체를 고르면 전부 돌려준다', () => {
    expect(filterByCategory(items, '전체')).toHaveLength(3)
  })
})

describe('sortForDisplay', () => {
  it('발주가 필요한 품목이 먼저 오고, 그 안에서는 이름순이다', () => {
    const items = [
      make(1, 'Malibu', 5, 2), // 충분
      make(2, 'Midori', 1, 6), // 발주 필요
      make(3, 'Campari', 3, 10), // 발주 필요
      make(4, 'Cointreau', 9, 2), // 충분
    ]
    expect(sortForDisplay(items).map((item) => item.name)).toEqual([
      'Campari',
      'Midori',
      'Cointreau',
      'Malibu',
    ])
  })

  it('원본 배열의 순서는 바꾸지 않는다', () => {
    const items = [make(1, 'Malibu', 5, 2), make(2, 'Campari', 3, 10)]
    sortForDisplay(items)
    expect(items.map((item) => item.id)).toEqual([1, 2])
  })
})

describe('adjustQuantity', () => {
  it('수량을 더하거나 뺀다', () => {
    expect(adjustQuantity(5, 1)).toBe(6)
    expect(adjustQuantity(5, -1)).toBe(4)
  })

  it('0 아래로는 내려가지 않는다', () => {
    expect(adjustQuantity(0, -1)).toBe(0)
    expect(adjustQuantity(0.5, -1)).toBe(0)
  })

  it('소수 계산 오차를 남기지 않는다', () => {
    expect(adjustQuantity(0.1, 0.2)).toBe(0.3)
    expect(adjustQuantity(2.5, 1)).toBe(3.5)
  })
})

describe('parseQuantity', () => {
  it('0 이상의 숫자는 숫자로 바꾼다', () => {
    expect(parseQuantity('12')).toBe(12)
    expect(parseQuantity('0')).toBe(0)
    expect(parseQuantity(' 2.5 ')).toBe(2.5)
  })

  it('숫자가 아니거나 음수, 빈 값, 소수 둘째 자리 이상은 null이다', () => {
    expect(parseQuantity('')).toBeNull()
    expect(parseQuantity('-1')).toBeNull()
    expect(parseQuantity('열두 병')).toBeNull()
    expect(parseQuantity('1.25')).toBeNull()
  })
})
