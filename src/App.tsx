import { useState } from 'react'
import Header from './components/Header'
import KeepingForm from './components/KeepingForm'
import KeepingList from './components/KeepingList'
import LoginPage from './components/LoginPage'
import { useKeepings } from './hooks/useKeepings'
import { useSession } from './hooks/useSession'
import { isStored, searchByCustomer, todayString } from './lib/keeping'
import { supabase } from './lib/supabase'

// 목록 화면 안의 탭
type Tab = '보관 중' | '지난 기록'

function App() {
  const today = todayString()

  const { session, checking } = useSession()
  const isLoggedIn = session !== null
  const { keepings, loading, error, add, setClosedAs } = useKeepings(isLoggedIn)

  const [tab, setTab] = useState<Tab>('보관 중')
  const [query, setQuery] = useState('')
  const [wantsLogin, setWantsLogin] = useState(false)

  // 로그인 버튼을 눌렀고 아직 로그인하지 않았을 때만 로그인 페이지를 보여준다
  const showLoginPage = wantsLogin && !isLoggedIn

  function handleLogout() {
    setWantsLogin(false)
    supabase?.auth.signOut()
  }

  // 보관 중인 병과 보관이 끝난 병을 나눈 뒤, 검색어로 한 번 더 거른다
  const stored = keepings.filter((keeping) => isStored(keeping))
  const closed = keepings.filter((keeping) => !isStored(keeping))
  const shownStored = searchByCustomer(stored, query)
  const shownClosed = searchByCustomer(closed, query)

  const isSearching = query.trim() !== ''

  return (
    <>
      <Header
        isLoggedIn={isLoggedIn}
        canLogin={supabase !== null && !checking}
        onLoginClick={() => setWantsLogin(true)}
        onLogoutClick={handleLogout}
        onHomeClick={() => setWantsLogin(false)}
      />

      <main>
        {checking && <p className="empty">로그인 상태를 확인하는 중입니다...</p>}

        {!checking && showLoginPage && <LoginPage onBack={() => setWantsLogin(false)} />}

        {!checking && !showLoginPage && (
          <>
            <section className="hero">
              <h1>키핑 보틀</h1>
              <p className="hero-sub">
                보관 중 {stored.length}병 · 지난 기록 {closed.length}병
              </p>
              <p className="notice">
                {isLoggedIn
                  ? '등록·처리한 내용이 저장됩니다.'
                  : '체험 모드입니다. 손님 정보는 모두 테스트용 가짜 데이터이고, 등록·처리한 내용은 새로고침하면 사라집니다.'}
              </p>
            </section>

            {error && <p className="form-error">{error}</p>}

            <div className="toolbar">
              <nav className="tabs">
                <button
                  type="button"
                  className={tab === '보관 중' ? 'tab tab-stored tab-active' : 'tab tab-stored'}
                  onClick={() => setTab('보관 중')}
                >
                  보관 중 {stored.length}
                </button>
                <button
                  type="button"
                  className={tab === '지난 기록' ? 'tab tab-closed tab-active' : 'tab tab-closed'}
                  onClick={() => setTab('지난 기록')}
                >
                  지난 기록 {closed.length}
                </button>
              </nav>

              <input
                className="search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="손님 이름 검색"
                aria-label="손님 이름 검색"
              />
            </div>

            {loading && <p className="empty">목록을 불러오는 중입니다...</p>}

            {!loading && tab === '보관 중' && (
              <>
                <details className="form-toggle">
                  <summary className="btn btn-primary">+ 키핑 등록</summary>
                  <KeepingForm today={today} onAdd={add} />
                </details>

                {isSearching && <p className="result-count">검색 결과 {shownStored.length}병</p>}
                <KeepingList
                  keepings={shownStored}
                  today={today}
                  emptyMessage={isSearching ? '검색된 병이 없습니다.' : '보관 중인 병이 없습니다.'}
                  onClose={(id, reason) => setClosedAs(id, reason)}
                />
              </>
            )}

            {!loading && tab === '지난 기록' && (
              <>
                <p className="notice notice-left">
                  소진·폐기 처리한 병입니다. 잘못 처리했다면 취소 버튼으로 보관 중으로 되돌릴 수
                  있습니다.
                </p>
                {isSearching && <p className="result-count">검색 결과 {shownClosed.length}병</p>}
                <KeepingList
                  keepings={shownClosed}
                  today={today}
                  emptyMessage={isSearching ? '검색된 기록이 없습니다.' : '지난 기록이 없습니다.'}
                  onRestore={(id) => setClosedAs(id, null)}
                />
              </>
            )}
          </>
        )}
      </main>
    </>
  )
}

export default App
