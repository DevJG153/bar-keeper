import { useState } from 'react'
import type { FormEvent } from 'react'
import { loginErrorMessage, MIN_PASSWORD_LENGTH, signupErrorMessage, validateSignup } from '../lib/signup'
import { supabase } from '../lib/supabase'

type Props = {
  onBack: () => void
}

// 같은 화면에서 로그인과 회원가입을 오간다
type Mode = '로그인' | '회원가입'

/** 매장 계정 로그인·회원가입 페이지 */
function LoginPage({ onBack }: Props) {
  const [mode, setMode] = useState<Mode>('로그인')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordAgain, setPasswordAgain] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSignup = mode === '회원가입'

  function switchMode(next: Mode) {
    setMode(next)
    setPassword('')
    setPasswordAgain('')
    setError('')
    setNotice('')
  }

  async function login() {
    if (!supabase) return
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    // 성공하면 useSession이 로그인 상태 변화를 알아채고 App이 화면을 바꾼다
    if (signInError) setError(loginErrorMessage(signInError.message))
  }

  async function signup() {
    if (!supabase) return

    const problem = validateSignup(email, password, passwordAgain)
    if (problem) {
      setError(problem)
      return
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
    if (signUpError) {
      setError(signupErrorMessage(signUpError.message))
      return
    }

    // 가입과 동시에 로그인된 경우. 화면 전환은 useSession이 맡는다
    if (data.session) return

    // 메일 확인을 켜 둔 경우: 이미 가입된 이메일이면 identities가 빈 배열로 온다
    if (data.user && data.user.identities?.length === 0) {
      setError('이미 가입된 이메일입니다. 로그인해 주세요.')
      return
    }

    setNotice('확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.')
    switchModeKeepingNotice()
  }

  // 가입 뒤 로그인 화면으로 돌려보내되, 방금 띄운 안내는 남긴다
  function switchModeKeepingNotice() {
    setMode('로그인')
    setPassword('')
    setPasswordAgain('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSubmitting(true)
    if (isSignup) await signup()
    else await login()
    setSubmitting(false)
  }

  return (
    <section className="login-page">
      <h1>{mode}</h1>
      <p className="hero-sub">
        {isSignup
          ? '매장마다 계정을 따로 만듭니다. 내 매장의 데이터는 내 계정에서만 보입니다'
          : '매장 계정으로 로그인하면 기록이 저장됩니다'}
      </p>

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
          비밀번호{isSignup && ` (${MIN_PASSWORD_LENGTH}자 이상)`}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
          />
        </label>
        {isSignup && (
          <label>
            비밀번호 확인
            <input
              type="password"
              value={passwordAgain}
              onChange={(e) => setPasswordAgain(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        )}

        {error && <p className="form-error">{error}</p>}
        {notice && <p className="result-count">{notice}</p>}

        <button type="submit" className="btn btn-primary btn-large" disabled={submitting}>
          {submitting ? '처리 중...' : mode}
        </button>
        <button
          type="button"
          className="btn btn-large"
          onClick={() => switchMode(isSignup ? '로그인' : '회원가입')}
        >
          {isSignup ? '이미 계정이 있습니다 (로그인)' : '새 매장 계정 만들기 (회원가입)'}
        </button>
        <button type="button" className="btn btn-large" onClick={onBack}>
          체험 모드로 돌아가기
        </button>
      </form>
    </section>
  )
}

export default LoginPage
