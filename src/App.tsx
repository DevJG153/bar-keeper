import { useState } from 'react'
import KeepingForm from './components/KeepingForm'
import KeepingList from './components/KeepingList'
import LoginForm from './components/LoginForm'
import { useKeepings } from './hooks/useKeepings'
import { useSession } from './hooks/useSession'
import { isStored, searchByCustomer, todayString } from './lib/keeping'
import { supabase } from './lib/supabase'

// 화면에 보여줄 페이지
type Page = '보관 중' | '지난 기록'

function App() {
  const today = todayString()

  const { session, checking } = useSession()
  const isLoggedIn = session !== null
  const { keepings, loading, error, add, setClosedAs } = useKeepings(isLoggedIn)

  const [page, setPage] = useState<Page>('보관 중')
  const [query, setQuery] = useState('')
  const [showLogin, setShowLogin] = useState(false)

  // 보관 중인 병과 보관이 끝난 병을 나눈 뒤, 검색어로 한 번 더 거른다
  const stored = keepings.filter((keeping) => isStored(keeping))
  const closed = keepings.filter((keeping) => !isStored(keeping))
  const shownStored = searchByCustomer(stored, query)
  const shownClosed = searchByCustomer(closed, query)

  const isSearching = query.trim() !== ''

  if (checking) {
    return (
      <main>
        <h1>Bar Keeper</h1>
        <p className="notice">로그인 상태를 확인하는 중입니다...</p>
      </main>
    )
  }

  return (
    <main>
      <h1>Bar Keeper</h1>

      {isLoggedIn ? (
        <p className="notice">
          매장 계정으로 로그인했습니다. 등록·처리한 내용이 저장됩니다.{' '}
          <button type="button" className="link-button" onClick={() => supabase?.auth.signOut()}>
            로그아웃
          </button>
        </p>
      ) : (
        <>
          <p className="notice">
            체험 모드 · 손님 정보는 모두 테스트용 가짜 데이터이고, 등록·처리한 내용은 저장되지 않아
            새로고침하면 사라집니다.{' '}
            {supabase && (
              <button
                type="button"
                className="link-button"
                onClick={() => setShowLogin(!showLogin)}
              >
                {showLogin ? '로그인 닫기' : '매장 계정 로그인'}
              </button>
            )}
          </p>
          {showLogin && <LoginForm />}
        </>
      )}

      {error && <p className="form-error">{error}</p>}

      <nav className="tabs">
        <button
          type="button"
          className={page === '보관 중' ? 'tab tab-active' : 'tab'}
          onClick={() => setPage('보관 중')}
        >
          보관 중 ({stored.length})
        </button>
        <button
          type="button"
          className={page === '지난 기록' ? 'tab tab-active' : 'tab'}
          onClick={() => setPage('지난 기록')}
        >
          지난 기록 ({closed.length})
        </button>
      </nav>

      <label className="search">
        손님 이름 검색
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="예: 김테스트"
        />
      </label>

      {loading && <p className="empty">목록을 불러오는 중입니다...</p>}

      {!loading && page === '보관 중' && (
        <>
          <details className="form-toggle">
            <summary>키핑 등록</summary>
            <KeepingForm today={today} onAdd={add} />
          </details>

          <h2>보관 중 {isSearching && `· 검색 결과 ${shownStored.length}병`}</h2>
          <KeepingList
            keepings={shownStored}
            today={today}
            emptyMessage={isSearching ? '검색된 병이 없습니다.' : '보관 중인 병이 없습니다.'}
            onClose={(id, reason) => setClosedAs(id, reason)}
          />
        </>
      )}

      {!loading && page === '지난 기록' && (
        <>
          <h2>지난 기록 {isSearching && `· 검색 결과 ${shownClosed.length}병`}</h2>
          <p className="notice">
            소진·폐기 처리한 병입니다. 잘못 처리했다면 취소 버튼으로 보관 중으로 되돌릴 수 있습니다.
          </p>
          <KeepingList
            keepings={shownClosed}
            today={today}
            emptyMessage={isSearching ? '검색된 기록이 없습니다.' : '지난 기록이 없습니다.'}
            onRestore={(id) => setClosedAs(id, null)}
          />
        </>
      )}
    </main>
  )
}

export default App
