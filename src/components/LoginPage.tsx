import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Props = {
  onBack: () => void
}

/** 매장 계정 로그인 페이지 */
function LoginPage({ onBack }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return

    setSubmitting(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)

    // 성공하면 useSession이 로그인 상태 변화를 알아채고 App이 목록 화면으로 바꾼다
    if (signInError) setError('이메일 또는 비밀번호가 올바르지 않습니다.')
  }

  return (
    <section className="login-page">
      <h1>로그인</h1>
      <p className="hero-sub">매장 계정으로 로그인하면 기록이 저장됩니다</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          이메일
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label>
          비밀번호
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-large" disabled={submitting}>
          {submitting ? '로그인 중...' : '로그인'}
        </button>
        <button type="button" className="btn btn-large" onClick={onBack}>
          체험 모드로 돌아가기
        </button>
      </form>
    </section>
  )
}

export default LoginPage
