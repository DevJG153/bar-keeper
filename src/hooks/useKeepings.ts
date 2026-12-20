import { useEffect, useState } from 'react'
import { buildSampleKeepings } from '../data/sampleKeepings'
import { todayString } from '../lib/keeping'
import type { ClosedReason, Keeping, NewKeeping } from '../lib/keeping'
import { fetchKeepings, insertKeeping, updateClosedAs } from '../lib/keepingRepository'
import { supabase } from '../lib/supabase'

/**
 * 키핑 목록과 그것을 바꾸는 함수들을 돌려주는 훅.
 *
 * - 로그인한 상태: 데이터베이스에서 불러오고, 바꿀 때마다 데이터베이스에 저장한다.
 * - 로그인하지 않은 상태(체험 모드): 샘플 데이터를 화면에서만 바꾼다. 새로고침하면 사라진다.
 */
// 이 훅이 돌려주는 값의 모양. 페이지가 props로 받을 때 쓴다
export type KeepingState = ReturnType<typeof useKeepings>

export function useKeepings(isLoggedIn: boolean) {
  const client = isLoggedIn ? supabase : null

  // 체험 모드용 목록
  // 함수를 넘기면 처음 한 번만 실행된다. 오늘 날짜를 기준으로 샘플을 만든다
  const [demoKeepings, setDemoKeepings] = useState<Keeping[]>(() =>
    buildSampleKeepings(todayString()),
  )
  // 데이터베이스에서 불러온 목록. 아직 불러오는 중이면 null
  const [dbKeepings, setDbKeepings] = useState<Keeping[] | null>(null)
  const [error, setError] = useState('')

  // 로그인하면 데이터베이스에서 목록을 불러온다
  useEffect(() => {
    if (!client) return

    let cancelled = false // 불러오는 도중 로그아웃하면 결과를 버리기 위한 표시
    fetchKeepings(client)
      .then((loaded) => {
        if (!cancelled) setDbKeepings(loaded)
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(`목록을 불러오지 못했습니다: ${cause.message}`)
      })

    // 로그아웃하면 불러온 손님 기록을 화면 메모리에서 비운다
    return () => {
      cancelled = true
      setDbKeepings(null)
      setError('')
    }
  }, [client])

  async function add(newKeeping: NewKeeping) {
    if (!client) {
      // 체험 모드: 가장 큰 id에 1을 더해 새 id를 만든다
      const nextId = Math.max(0, ...demoKeepings.map((keeping) => keeping.id)) + 1
      setDemoKeepings([...demoKeepings, { ...newKeeping, id: nextId, closedAs: null }])
      return
    }

    try {
      const saved = await insertKeeping(client, newKeeping)
      setDbKeepings((current) => [...(current ?? []), saved])
      setError('')
    } catch (cause) {
      setError(`등록하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  async function setClosedAs(id: number, closedAs: ClosedReason | null) {
    if (!client) {
      setDemoKeepings(
        demoKeepings.map((keeping) => (keeping.id === id ? { ...keeping, closedAs } : keeping)),
      )
      return
    }

    try {
      const saved = await updateClosedAs(client, id, closedAs)
      setDbKeepings((current) =>
        (current ?? []).map((keeping) => (keeping.id === id ? saved : keeping)),
      )
      setError('')
    } catch (cause) {
      setError(`처리하지 못했습니다: ${(cause as Error).message}`)
    }
  }

  return {
    keepings: client ? (dbKeepings ?? []) : demoKeepings,
    loading: client !== null && dbKeepings === null && error === '',
    error,
    add,
    setClosedAs,
  }
}
