import { CATEGORIES, UNITS } from './item'
import type { Category, Item, NewItem, Unit } from './item'

/** 데이터베이스 items 테이블의 한 행 */
export type ItemRow = {
  id: number
  category: string
  name: string
  name_ko: string
  unit: string
  quantity: number
  min_quantity: number
  supplier: string
}

/** 데이터베이스 행 → 앱에서 쓰는 Item */
export function rowToItem(row: ItemRow): Item {
  return {
    id: row.id,
    category: toCategory(row.category),
    name: row.name,
    nameKo: row.name_ko ?? '',
    unit: toUnit(row.unit),
    quantity: Number(row.quantity),
    minQuantity: Number(row.min_quantity),
    supplier: row.supplier,
  }
}

/**
 * 앱의 값 → 데이터베이스에 넣을 열.
 * 바꿀 항목만 넘겨도 되도록, 들어온 항목만 골라서 옮긴다.
 */
export function itemToRow(item: Partial<NewItem>): Partial<Omit<ItemRow, 'id'>> {
  const row: Partial<Omit<ItemRow, 'id'>> = {}
  if (item.category !== undefined) row.category = item.category
  if (item.name !== undefined) row.name = item.name
  if (item.nameKo !== undefined) row.name_ko = item.nameKo
  if (item.unit !== undefined) row.unit = item.unit
  if (item.quantity !== undefined) row.quantity = item.quantity
  if (item.minQuantity !== undefined) row.min_quantity = item.minQuantity
  if (item.supplier !== undefined) row.supplier = item.supplier
  return row
}

// 데이터베이스에서 온 문자열이 정해진 값일 때만 받아들인다
function toUnit(value: string): Unit {
  return (UNITS as readonly string[]).includes(value) ? (value as Unit) : '개'
}

function toCategory(value: string): Category {
  return (CATEGORIES as readonly string[]).includes(value) ? (value as Category) : '칵테일용 주류'
}
