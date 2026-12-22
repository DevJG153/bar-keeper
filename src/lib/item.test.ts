import { describe, expect, it } from 'vitest'
import {
  adjustQuantity,
  filterByCategory,
  itemsToReorder,
  needsReorder,
  parseQuantity,
  searchItems,
  sortForDisplay,
  suggestLiquors,
  withoutDuplicates,
} from './item'
import type { Category, Item } from './item'

const make = (
  id: number,
  name: string,
  quantity: number,
  minQuantity: number,
  category: Category = '리큐르·베이스',
  nameKo = '',
): Item => ({
  id,
  category,
  name,
  nameKo,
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
    make(1, 'Campari', 5, 2, '리큐르·베이스'),
    make(2, 'Test Single Malt', 3, 1, '싱글몰트 위스키'),
    make(3, 'Midori', 1, 1, '리큐르·베이스'),
  ]

  it('고른 분류의 품목만 돌려준다', () => {
    expect(filterByCategory(items, '싱글몰트 위스키').map((item) => item.id)).toEqual([2])
    expect(filterByCategory(items, '리큐르·베이스').map((item) => item.id)).toEqual([1, 3])
  })

  it('전체를 고르면 전부 돌려준다', () => {
    expect(filterByCategory(items, '전체')).toHaveLength(3)
  })
})

describe('suggestLiquors', () => {
  const items = [
    make(1, 'Glenfiddich 12', 2, 1, '싱글몰트 위스키', '글렌피딕 12년'),
    make(2, 'Balvenie 12', 2, 1, '싱글몰트 위스키', '발베니 12년'),
    make(3, 'The Glenlivet 12', 2, 1, '싱글몰트 위스키', '더 글렌리벳 12년'),
    make(4, 'Hennessy V.S.O.P', 2, 1, '꼬냑', '헤네시 V.S.O.P'),
    { ...make(5, 'Lemon', 2, 1, '리큐르·베이스', '레몬'), unit: '개' as const },
  ]
  const ids = (query: string) => suggestLiquors(items, query).map((item) => item.id)

  it('초성, 한글 일부, 영문 일부로 찾는다', () => {
    expect(ids('ㅂㅂㄴ')).toEqual([2])
    expect(ids('피딕')).toEqual([1])
    expect(ids('henn')).toEqual([4])
  })

  it('검색어로 시작하는 술을 먼저 놓는다', () => {
    expect(ids('글렌')).toEqual([1, 3])
    expect(suggestLiquors([...items].reverse(), '글렌').map((item) => item.id)).toEqual([1, 3])
  })

  it('분류 이름으로도 찾는다', () => {
    expect(ids('싱글몰트')).toEqual([1, 2, 3])
    expect(ids('꼬냑')).toEqual([4])
  })

  it('검색어가 없거나 병으로 세지 않는 품목이면 보여주지 않는다', () => {
    expect(ids(' ')).toEqual([])
    expect(ids('레몬')).toEqual([])
  })
})

describe('searchItems', () => {
  const items = [
    make(1, 'Edradour 12 Cask Strength Batch 4', 2, 1, '싱글몰트 위스키', '에드라두어 12년 CS 배치 4'),
    make(2, "Jack Daniel's", 2, 1, '아메리칸 위스키', '잭다니엘'),
    make(3, 'Campari', 2, 1, '리큐르·베이스', '캄파리'),
  ]
  const ids = (query: string) => searchItems(items, query).map((item) => item.id)

  it('한글 이름의 일부만 입력해도 찾는다', () => {
    expect(ids('에드라')).toEqual([1])
    expect(ids('캄파')).toEqual([3])
  })

  it('영문 이름은 대소문자를 가리지 않고 찾는다', () => {
    expect(ids('edra')).toEqual([1])
    expect(ids('CAMPARI')).toEqual([3])
  })

  it('띄어쓰기와 따옴표가 달라도 찾는다', () => {
    expect(ids('잭 다니엘')).toEqual([2])
    expect(ids('jack daniels')).toEqual([2])
    expect(ids('에드라두어12년')).toEqual([1])
  })

  it('검색어가 비어 있으면 전부 돌려준다', () => {
    expect(ids('')).toEqual([1, 2, 3])
    expect(ids('   ')).toEqual([1, 2, 3])
  })

  it('맞는 품목이 없으면 빈 배열을 돌려준다', () => {
    expect(ids('소주')).toEqual([])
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

describe('withoutDuplicates', () => {
  it('이미 있는 품목과 이름이 같은 후보는 뺀다', () => {
    const existing = [make(10, 'Campari', 2, 1)]
    const candidates = [make(1, 'Campari', 0, 1), make(2, 'Kahlua', 0, 1)]

    expect(withoutDuplicates(candidates, existing).map((item) => item.id)).toEqual([2])
  })

  it('후보끼리 이름이 같으면 먼저 나온 것만 남긴다', () => {
    const candidates = [make(1, 'Kahlua', 0, 1), make(2, 'Kahlua', 5, 1), make(3, 'Midori', 0, 1)]

    expect(withoutDuplicates(candidates, []).map((item) => item.id)).toEqual([1, 3])
  })

  it('앞뒤 공백과 대소문자가 달라도 같은 이름으로 본다', () => {
    const existing = [make(10, 'Campari', 2, 1)]

    expect(withoutDuplicates([make(1, ' campari ', 0, 1)], existing)).toEqual([])
  })

  it('겹치는 것이 없으면 후보를 그대로 돌려준다', () => {
    const candidates = [make(1, 'Kahlua', 0, 1), make(2, 'Midori', 0, 1)]

    expect(withoutDuplicates(candidates, [make(10, 'Campari', 2, 1)])).toEqual(candidates)
  })
})
