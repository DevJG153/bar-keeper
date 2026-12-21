import { useEffect, useState } from 'react'
import { sampleItems } from '../data/sampleItems'
import type { Item, NewItem } from '../lib/item'
import { quantitiesAfterReceipt } from '../lib/order'
import type { OrderLine } from '../lib/order'
import {
  countDeletedItems,
  fetchItems,
  insertItem,
  loadDefaultItems,
  restoreDeletedItems,
  softDeleteAllItems,
  updateItem,
} from '../lib/itemRepository'
import { supabase } from '../lib/supabase'

/**
 * 재고 목록과 그것을 바꾸는 함수들을 돌려주는 훅.
 * useKeepings와 같은 방식이다: 로그인하면 데이터베이스, 아니면 샘플 데이터(체험 모드).
 */
export function useItems(isLoggedIn: boolean) {
  const client = isLoggedIn ? supabase : null

  // 체험 모드: 보이는 품목과, 지워서 따로 보관 중인 품목
  const [demoItems, setDemoItems] = useState<Item[]>(sampleItems)
  const [demoDeleted, setDemoDeleted] = useState<Item[]>([])

  // 로그인 모드: 보이는 품목(null이면 불러오는 중)과, 지운 품목의 개수
  const [dbItems, setDbItems] = useState<Item[] | null>(null)
  const [dbDeletedCount, setDbDeletedCount] = useState(0)

  const [error, setError] = useState('')

  useEffect(() => {
    if (!client) return

    let cancelled = false
    // 두 요청을 동시에 보내고, 둘 다 끝나면 한 번에 반영한다
    Promise.all([fetchItems(client), countDeletedItems(client)])
      .then(([loaded, deletedCount]) => {
        if (cancelled) return
        setDbItems(loaded)
        setDbDeletedCount(deletedCount)
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(`재고를 불러오지 못했습니다: ${cause.message}`)
      })

    return () => {
      cancelled = true
      setDbItems(null)
      setDbDeletedCount(0)
      setError('')
    }
  }, [client])

  async function add(newItem: NewItem) {
    if (!client) {
      // 지운 품목과도 id가 겹치지 않게 한다 (복구했을 때 같은 id가 둘이 되면 안 된다)
      const usedIds = [...demoItems, ...demoDeleted].map((item) => item.id)
      setDemoItems([...demoItems, { ...newItem, id: Math.max(0, ...usedIds) + 1 }])
      return
    }

    try {
      const saved = await insertItem(client, newItem)
      setDbItems((current) => [...(current ?? []), saved])
      setError('')
    } catch (cause) {
      setError(`등록하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  // 품목 하나에서 넘겨받은 항목만 바꾼다. 수량 조절과 품목 수정이 모두 이 함수를 쓴다
  async function update(id: number, changes: Partial<NewItem>) {
    if (!client) {
      setDemoItems(demoItems.map((item) => (item.id === id ? { ...item, ...changes } : item)))
      return
    }

    try {
      const saved = await updateItem(client, id, changes)
      setDbItems((current) => (current ?? []).map((item) => (item.id === id ? saved : item)))
      setError('')
    } catch (cause) {
      setError(`저장하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  /**
   * 발주한 술이 입고됐을 때 화면의 재고를 맞춘다.
   * - 체험 모드: 주문 수량만큼 직접 더한다.
   * - 로그인 모드: 수량은 데이터베이스가 입고 처리와 함께 이미 올렸다. 그 결과를 다시 불러온다.
   */
  async function applyReceipt(lines: OrderLine[]) {
    if (!client) {
      const quantityOf = new Map(
        quantitiesAfterReceipt(demoItems, lines).map((change) => [change.id, change.quantity]),
      )
      setDemoItems(
        demoItems.map((item) =>
          quantityOf.has(item.id) ? { ...item, quantity: quantityOf.get(item.id)! } : item,
        ),
      )
      return
    }

    try {
      setDbItems(await fetchItems(client))
      setError('')
    } catch (cause) {
      setError(`재고를 다시 불러오지 못했습니다: ${(cause as Error).message}`)
    }
  }

  // 기본 품목을 불러온다. 품목이 하나도 없는 매장에서만 쓴다
  async function loadDefaults() {
    if (!client) {
      // 지운 품목과 id가 겹치지 않게 번호를 뒤로 민다 (복구했을 때 같은 id가 둘이 되면 안 된다)
      const offset = Math.max(0, ...demoDeleted.map((item) => item.id))
      setDemoItems(sampleItems.map((item) => ({ ...item, id: item.id + offset })))
      return
    }

    try {
      setDbItems(await loadDefaultItems(client))
      setError('')
    } catch (cause) {
      setError(`기본 품목을 불러오지 못했습니다: ${(cause as Error).message}`)
    }
  }

  // 보이는 품목을 전부 지운다. 실제로 없애지 않고 따로 보관해 두므로 restore로 되돌릴 수 있다
  async function clear() {
    if (!client) {
      setDemoDeleted([...demoDeleted, ...demoItems])
      setDemoItems([])
      return
    }

    try {
      const deletedNow = await softDeleteAllItems(client)
      setDbItems([])
      setDbDeletedCount((current) => current + deletedNow)
      setError('')
    } catch (cause) {
      setError(`지우지 못했습니다: ${(cause as Error).message}`)
    }
  }

  // 지운 품목을 전부 되살린다
  async function restore() {
    if (!client) {
      setDemoItems([...demoItems, ...demoDeleted])
      setDemoDeleted([])
      return
    }

    try {
      const restored = await restoreDeletedItems(client)
      setDbItems((current) => [...(current ?? []), ...restored])
      setDbDeletedCount(0)
      setError('')
    } catch (cause) {
      setError(`복구하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  return {
    items: client ? (dbItems ?? []) : demoItems,
    // 복구할 수 있는 품목 수
    deletedCount: client ? dbDeletedCount : demoDeleted.length,
    loading: client !== null && dbItems === null && error === '',
    error,
    add,
    update,
    applyReceipt,
    loadDefaults,
    clear,
    restore,
  }
}

// 이 훅이 돌려주는 값의 타입. 재고 데이터를 props로 넘겨받는 페이지에서 쓴다
export type Inventory = ReturnType<typeof useItems>
