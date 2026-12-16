import { useEffect, useState } from 'react'
import { sampleItems } from '../data/sampleItems'
import type { Item, NewItem } from '../lib/item'
import { deleteAllItems, fetchItems, insertItem, updateItem } from '../lib/itemRepository'
import { supabase } from '../lib/supabase'

/**
 * 재고 목록과 그것을 바꾸는 함수들을 돌려주는 훅.
 * useKeepings와 같은 방식이다: 로그인하면 데이터베이스, 아니면 샘플 데이터(체험 모드).
 */
export function useItems(isLoggedIn: boolean) {
  const client = isLoggedIn ? supabase : null

  const [demoItems, setDemoItems] = useState<Item[]>(sampleItems)
  const [dbItems, setDbItems] = useState<Item[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!client) return

    let cancelled = false
    fetchItems(client)
      .then((loaded) => {
        if (!cancelled) setDbItems(loaded)
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(`재고를 불러오지 못했습니다: ${cause.message}`)
      })

    return () => {
      cancelled = true
      setDbItems(null)
      setError('')
    }
  }, [client])

  async function add(newItem: NewItem) {
    if (!client) {
      const nextId = Math.max(0, ...demoItems.map((item) => item.id)) + 1
      setDemoItems([...demoItems, { ...newItem, id: nextId }])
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

  // 모든 품목을 지운다. 화면에서 확인을 받은 뒤에만 불러야 한다
  async function clear() {
    if (!client) {
      setDemoItems([])
      return
    }

    try {
      await deleteAllItems(client)
      setDbItems([])
      setError('')
    } catch (cause) {
      setError(`지우지 못했습니다: ${(cause as Error).message}`)
    }
  }

  return {
    clear,
    items: client ? (dbItems ?? []) : demoItems,
    loading: client !== null && dbItems === null && error === '',
    error,
    add,
    update,
  }
}
