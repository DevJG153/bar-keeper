import type { Item } from '../lib/item'

/**
 * 체험 모드용 재고 목록.
 *
 * - 품목과 분류는 실제 매장에서 관리하던 칵테일용 주류 목록을 따른다.
 * - 현재 수량, 기준 수량은 화면 확인을 위해 넣은 임시 값이다.
 */
export const sampleItems: Item[] = [
  { id: 1, category: '칵테일용 주류', name: 'Bacardi Rum', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 2, category: '칵테일용 주류', name: 'Smirnoff Red Vodka', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 3, category: '칵테일용 주류', name: 'Peachtree', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 4, category: '칵테일용 주류', name: 'Campari', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 5, category: '칵테일용 주류', name: 'Lime Juice', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 6, category: '칵테일용 주류', name: 'Kahlua', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 7, category: '칵테일용 주류', name: 'De Kuyper Triple Sec', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 8, category: '칵테일용 주류', name: 'Cointreau', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 9, category: '칵테일용 주류', name: 'Apple Pucker', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 10, category: '칵테일용 주류', name: 'Malibu', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 11, category: '칵테일용 주류', name: 'Bols Banana Liqueur', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 12, category: '칵테일용 주류', name: 'Bols Cherry Liqueur', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 13, category: '칵테일용 주류', name: 'Midori', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 14, category: '칵테일용 주류', name: 'De Kuyper Blue Curacao', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 15, category: '칵테일용 주류', name: 'Blended Whisky (The Famous Grouse)', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 16, category: '칵테일용 주류', name: 'Angostura Bitters', unit: '병', quantity: 2, minQuantity: 1, supplier: '' },
  { id: 17, category: '칵테일용 주류', name: 'La Perruche Sugar Cubes', unit: '박스', quantity: 2, minQuantity: 1, supplier: '' },
]
