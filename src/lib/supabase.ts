import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

// Vite는 VITE_ 로 시작하는 환경 변수만 브라우저 코드에 넣어 준다
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Supabase 연결 객체.
 * 환경 변수가 없으면 null 이고, 이때 앱은 저장 없이 샘플 데이터로만 동작한다.
 */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null
