import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

/** 매장 계정 로그인 폼 */
function LoginForm() {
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

    // 성공하면 useSession이 로그인 상태 변화를 알아채고 화면이 바뀐다
    if (signInError) setError('이메일 또는 비밀번호가 올바르지 않습니다.')
  }

  return (
    <form className="keeping-form" onSubmit={handleSubmit}>
      <label>
        매장 계정 이메일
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

      <button type="submit" disabled={submitting}>
        {submitting ? '로그인 중...' : '로그인'}
      </button>
    </form>
  )
}

export default LoginForm
