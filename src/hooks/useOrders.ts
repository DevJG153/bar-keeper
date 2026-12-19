import { useEffect, useState } from 'react'
import type { Order, OrderLine } from '../lib/order'
import {
  fetchOrders,
  insertOrder,
  markOrderReceived,
  softDeleteOrder,
  updateOrderLines,
} from '../lib/orderRepository'
import { supabase } from '../lib/supabase'

/**
 * 발주 내역과 그것을 바꾸는 함수들을 돌려주는 훅.
 * 다른 훅과 같은 방식이다: 로그인하면 데이터베이스, 아니면 메모리(체험 모드).
 */
export function useOrders(isLoggedIn: boolean) {
  const client = isLoggedIn ? supabase : null

  const [demoOrders, setDemoOrders] = useState<Order[]>([])
  const [dbOrders, setDbOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!client) return

    let cancelled = false
    fetchOrders(client)
      .then((loaded) => {
        if (!cancelled) setDbOrders(loaded)
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(`발주 내역을 불러오지 못했습니다: ${cause.message}`)
      })

    return () => {
      cancelled = true
      setDbOrders(null)
      setError('')
    }
  }, [client])

  /** 발주를 저장한다. 성공하면 true를 돌려준다 */
  async function add(lines: OrderLine[]): Promise<boolean> {
    if (!client) {
      const nextId = Math.max(0, ...demoOrders.map((order) => order.id)) + 1
      const order: Order = {
        id: nextId,
        createdAt: new Date().toISOString(),
        lines,
        receivedAt: null,
      }
      setDemoOrders([order, ...demoOrders])
      return true
    }

    try {
      const saved = await insertOrder(client, lines)
      setDbOrders((current) => [saved, ...(current ?? [])])
      setError('')
      return true
    } catch (cause) {
      setError(`발주를 저장하지 못했습니다: ${(cause as Error).message}`)
      return false
    }
  }

  /** 발주 한 건을 입고 완료로 바꾼다. 성공하면 true를 돌려준다 */
  async function markReceived(id: number): Promise<boolean> {
    if (!client) {
      const receivedAt = new Date().toISOString()
      setDemoOrders(
        demoOrders.map((order) => (order.id === id ? { ...order, receivedAt } : order)),
      )
      return true
    }

    try {
      const saved = await markOrderReceived(client, id)
      setDbOrders((current) => (current ?? []).map((order) => (order.id === id ? saved : order)))
      setError('')
      return true
    } catch (cause) {
      setError(`입고 처리하지 못했습니다: ${(cause as Error).message}`)
      return false
    }
  }

  /** 발주 한 건의 품목 목록을 바꾼다. 성공하면 true를 돌려준다 */
  async function updateLines(id: number, lines: OrderLine[]): Promise<boolean> {
    if (!client) {
      setDemoOrders(demoOrders.map((order) => (order.id === id ? { ...order, lines } : order)))
      return true
    }

    try {
      const saved = await updateOrderLines(client, id, lines)
      setDbOrders((current) => (current ?? []).map((order) => (order.id === id ? saved : order)))
      setError('')
      return true
    } catch (cause) {
      setError(`발주를 수정하지 못했습니다: ${(cause as Error).message}`)
      return false
    }
  }

  /** 발주 한 건을 내역에서 지운다 */
  async function remove(id: number) {
    if (!client) {
      setDemoOrders(demoOrders.filter((order) => order.id !== id))
      return
    }

    try {
      await softDeleteOrder(client, id)
      setDbOrders((current) => (current ?? []).filter((order) => order.id !== id))
      setError('')
    } catch (cause) {
      setError(`발주를 삭제하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  return {
    updateLines,
    remove,
    orders: client ? (dbOrders ?? []) : demoOrders,
    loading: client !== null && dbOrders === null && error === '',
    error,
    add,
    markReceived,
  }
}
