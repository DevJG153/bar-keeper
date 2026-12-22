import { findHangul } from './hangul'

// 재고를 세는 단위. 주류는 병, 식자재는 개·kg·팩·박스로 센다
export const UNITS = ['병', '개', 'kg', '팩', '박스'] as const
export type Unit = (typeof UNITS)[number]

// 재고 분류. 매장에서는 손님에게 내는 술(메뉴판의 구분)과 리큐르·베이스를 나눠 관리했다
export const CATEGORIES = [
  '싱글몰트 위스키',
  '블렌디드 위스키',
  '아메리칸 위스키',
  '재패니즈 위스키',
  '아이리시 위스키',
  '꼬냑',
  '데낄라',
  '맥주',
  '리큐르·베이스',
] as const
export type Category = (typeof CATEGORIES)[number]

/** 재고 품목 하나 */
export type Item = {
  id: number
  category: Category // 분류
  name: string // 품목 이름 (영문)
  nameKo: string // 한글 이름. 검색과 표시에 쓴다
  unit: Unit // 세는 단위
  quantity: number // 현재 수량
  minQuantity: number // 기준 수량. 현재 수량이 이 값 이하이면 발주가 필요하다
  supplier: string // 공급처
}

// 등록 폼이 만들어 주는 값. id는 저장할 때 붙는다
export type NewItem = Omit<Item, 'id'>

/** 현재 수량이 기준 수량 이하이면 발주가 필요하다 */
export function needsReorder(item: Item): boolean {
  return item.quantity <= item.minQuantity
}

/** 고른 분류의 품목만 돌려준다. '전체'를 고르면 전부 돌려준다 */
export function filterByCategory(items: Item[], category: Category | '전체'): Item[] {
  if (category === '전체') return items
  return items.filter((item) => item.category === category)
}

/**
 * 검색을 위해 글자를 같은 모양으로 맞춘다.
 * 영문은 소문자로 바꾸고, 띄어쓰기와 따옴표·마침표·하이픈은 없앤다.
 * 그래서 "잭 다니엘"과 "잭다니엘", "jack daniels"와 "Jack Daniel's"가 같은 것으로 취급된다.
 */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s'’.-]/g, '')
}

/**
 * 영문 이름이나 한글 이름에 검색어가 들어 있는 품목만 돌려준다.
 * 이름의 일부나 초성만 입력해도 찾는다. 검색어가 비어 있으면 전부 돌려준다.
 */
export function searchItems(items: Item[], query: string): Item[] {
  const keyword = normalize(query)
  if (keyword === '') return items

  return items.filter((item) => nameIndex(item, keyword) >= 0)
}

/** 영문이나 한글 이름에서 검색어가 시작하는 가장 앞자리. 없으면 -1 */
function nameIndex(item: Item, keyword: string): number {
  const found = [item.name, item.nameKo]
    .map((name) => findHangul(normalize(name), keyword))
    .filter((index) => index >= 0)
  return found.length > 0 ? Math.min(...found) : -1
}

/**
 * 키핑을 등록할 때 보여줄 술 목록. 병으로 세는 품목에서만 찾는다.
 * 검색어로 시작하는 술, 이름 중간에 들어 있는 술, 분류('싱글몰트')만 맞는 술 순서로 놓는다.
 */
export function suggestLiquors(items: Item[], query: string): Item[] {
  const keyword = normalize(query)
  if (keyword === '') return []

  const rank = (item: Item) => {
    const index = nameIndex(item, keyword)
    if (index >= 0) return index === 0 ? 0 : 1
    return findHangul(normalize(item.category), keyword) >= 0 ? 2 : 3
  }

  return items
    .filter((item) => item.unit === '병')
    .map((item) => ({ item, rank: rank(item) }))
    .filter((entry) => entry.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.item)
}

/** 발주가 필요한 품목만 골라 돌려준다 */
export function itemsToReorder(items: Item[]): Item[] {
  return items.filter((item) => needsReorder(item))
}

/**
 * 목록에 보여줄 순서로 정렬한다.
 * 발주가 필요한 품목이 먼저 오고, 그 안에서는 이름순이다.
 */
export function sortForDisplay(items: Item[]): Item[] {
  return [...items].sort((a, b) => {
    const aFirst = needsReorder(a) ? 0 : 1
    const bFirst = needsReorder(b) ? 0 : 1
    if (aFirst !== bFirst) return aFirst - bFirst
    return a.name.localeCompare(b.name, 'ko')
  })
}

/**
 * 수량을 delta만큼 바꾼 값을 돌려준다. 0 아래로는 내려가지 않는다.
 * 0.1 + 0.2 = 0.30000000000000004 같은 소수 계산 오차를 막기 위해 소수 첫째 자리로 맞춘다.
 */
export function adjustQuantity(quantity: number, delta: number): number {
  const next = Math.round((quantity + delta) * 10) / 10
  return Math.max(0, next)
}

/**
 * 입력 칸의 문자열을 수량으로 바꾼다.
 * 0 이상의 숫자(소수 첫째 자리까지)가 아니면 null을 돌려준다.
 */
export function parseQuantity(text: string): number | null {
  if (!/^\d+(\.\d)?$/.test(text.trim())) return null
  return Number(text.trim())
}

/**
 * 후보 품목 중에서 "이미 있는 품목과 이름이 같은 것"을 빼고 돌려준다.
 * 후보끼리 이름이 같으면 먼저 나온 것 하나만 남긴다.
 * 이름은 앞뒤 공백과 영문 대소문자를 무시하고 비교한다.
 *
 * 지운 품목을 복구할 때 쓴다. 전부 지우고 기본 품목을 불러온 뒤 복구하면
 * 같은 품목이 두 개씩 생기기 때문이다.
 */
export function withoutDuplicates(candidates: Item[], existing: Item[]): Item[] {
  const key = (item: Item) => item.name.trim().toLowerCase()
  const seen = new Set(existing.map(key))

  return candidates.filter((item) => {
    if (seen.has(key(item))) return false
    seen.add(key(item))
    return true
  })
}
