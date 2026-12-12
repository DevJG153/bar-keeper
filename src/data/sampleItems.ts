import type { Item } from '../lib/item'

/**
 * 화면 개발과 체험 모드용 샘플 재고.
 * 품목, 수량, 공급처는 모두 예시로 만든 값이다.
 */
export const sampleItems: Item[] = [
  { id: 1, name: '진', unit: '병', quantity: 4, minQuantity: 2, supplier: '주류 거래처A' },
  { id: 2, name: '버번 위스키', unit: '병', quantity: 2, minQuantity: 2, supplier: '주류 거래처A' },
  { id: 3, name: '데킬라', unit: '병', quantity: 1, minQuantity: 2, supplier: '주류 거래처A' },
  { id: 4, name: '토닉워터', unit: '박스', quantity: 3, minQuantity: 1, supplier: '음료 거래처B' },
  { id: 5, name: '탄산수', unit: '박스', quantity: 1, minQuantity: 1, supplier: '음료 거래처B' },
  { id: 6, name: '라임', unit: '개', quantity: 8, minQuantity: 10, supplier: '식자재 거래처C' },
  { id: 7, name: '레몬', unit: '개', quantity: 15, minQuantity: 10, supplier: '식자재 거래처C' },
  { id: 8, name: '얼음', unit: 'kg', quantity: 12.5, minQuantity: 5, supplier: '식자재 거래처C' },
  { id: 9, name: '냅킨', unit: '팩', quantity: 6, minQuantity: 2, supplier: '식자재 거래처C' },
]
