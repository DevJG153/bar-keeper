import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

/**
 * 로그인 상태를 알려주는 훅.
 * session이 null이면 로그인하지 않은 상태다.
 */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  // 처음에는 "이미 로그인되어 있는지" 확인하는 중이다. Supabase 설정이 없으면 확인할 것이 없다
  const [checking, setChecking] = useState(supabase !== null)

  useEffect(() => {
    if (!supabase) return

    // 1. 브라우저에 남아 있는 로그인 정보를 확인한다
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })

    // 2. 이후 로그인·로그아웃이 일어날 때마다 알림을 받는다
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    // 화면이 사라질 때 알림 받기를 그만둔다
    return () => data.subscription.unsubscribe()
  }, [])

  return { session, checking }
}
