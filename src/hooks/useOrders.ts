import { useEffect, useState } from 'react'
import { buildSampleOrders } from '../data/sampleOrders'
import { isActiveOrder } from '../lib/order'
import type { Order, OrderLine } from '../lib/order'
import {
  fetchOrders,
  insertOrder,
  markOrderReceived,
  restoreOrder,
  softDeleteOrder,
  updateOrderLines,
} from '../lib/orderRepository'
import { supabase } from '../lib/supabase'

/**
 * 발주 내역과 그것을 바꾸는 함수들을 돌려주는 훅.
 * 다른 훅과 같은 방식이다: 로그인하면 데이터베이스, 아니면 메모리(체험 모드).
 *
 * 삭제한 발주도 목록에 그대로 두고 deletedAt으로 구분한다. 그래서 복구할 수 있다.
 */
// 이 훅이 돌려주는 값의 모양. 페이지가 props로 받을 때 쓴다
export type OrderState = ReturnType<typeof useOrders>

export function useOrders(isLoggedIn: boolean) {
  const client = isLoggedIn ? supabase : null

  // 체험 모드는 어제 넣은 발주 한 건으로 시작한다. 함수를 넘기면 처음 한 번만 실행된다
  const [demoOrders, setDemoOrders] = useState<Order[]>(() => buildSampleOrders(new Date()))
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
        deletedAt: null,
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

  /**
   * 발주 한 건을 바꾸는 공통 함수. 수정·입고·삭제·복구가 모두 "한 건의 일부 값을 바꾸는 일"이라 같이 쓴다.
   * - demoChanges: 체험 모드에서 덮어쓸 값
   * - save: 로그인 모드에서 데이터베이스에 저장하고 바뀐 발주를 돌려주는 함수
   */
  async function change(
    id: number,
    demoChanges: Partial<Order>,
    save: (client: NonNullable<typeof supabase>) => Promise<Order>,
    failMessage: string,
  ): Promise<boolean> {
    if (!client) {
      setDemoOrders(
        demoOrders.map((order) => (order.id === id ? { ...order, ...demoChanges } : order)),
      )
      return true
    }

    try {
      const saved = await save(client)
      setDbOrders((current) => (current ?? []).map((order) => (order.id === id ? saved : order)))
      setError('')
      return true
    } catch (cause) {
      setError(`${failMessage}: ${(cause as Error).message}`)
      return false
    }
  }

  const now = () => new Date().toISOString()

  const all = client ? (dbOrders ?? []) : demoOrders

  return {
    // 발주 내역에 보이는 발주와, 삭제해서 따로 보관 중인 발주
    orders: all.filter(isActiveOrder),
    deletedOrders: all.filter((order) => !isActiveOrder(order)),
    loading: client !== null && dbOrders === null && error === '',
    error,
    add,
    updateLines: (id: number, lines: OrderLine[]) =>
      change(id, { lines }, (c) => updateOrderLines(c, id, lines), '발주를 수정하지 못했습니다'),
    markReceived: (id: number) =>
      change(id, { receivedAt: now() }, (c) => markOrderReceived(c, id), '입고 처리하지 못했습니다'),
    remove: (id: number) =>
      change(id, { deletedAt: now() }, (c) => softDeleteOrder(c, id), '발주를 삭제하지 못했습니다'),
    restore: (id: number) =>
      change(id, { deletedAt: null }, (c) => restoreOrder(c, id), '발주를 복구하지 못했습니다'),
  }
}
