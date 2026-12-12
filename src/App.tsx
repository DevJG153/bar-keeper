import { useState } from 'react'
import KeepingForm from './components/KeepingForm'
import type { NewKeeping } from './components/KeepingForm'
import KeepingList from './components/KeepingList'
import { sampleKeepings } from './data/sampleKeepings'
import { isStored, searchByCustomer, todayString } from './lib/keeping'
import type { ClosedReason, Keeping } from './lib/keeping'

// 화면에 보여줄 페이지
type Page = '보관 중' | '지난 기록'

function App() {
  const today = todayString()

  // 키핑 목록. 처음에는 샘플 데이터로 시작하고, 등록하면 여기에 추가된다
  const [keepings, setKeepings] = useState<Keeping[]>(sampleKeepings)
  const [page, setPage] = useState<Page>('보관 중')
  const [query, setQuery] = useState('')

  function handleAdd(newKeeping: NewKeeping) {
    // 가장 큰 id에 1을 더해 새 id를 만든다
    const nextId = Math.max(0, ...keepings.map((keeping) => keeping.id)) + 1
    const keeping: Keeping = { ...newKeeping, id: nextId, closedAs: null }

    // 기존 배열을 고치지 않고, 새 항목을 더한 새 배열로 바꾼다
    setKeepings([...keepings, keeping])
  }

  // id가 같은 병 하나만 closedAs를 바꾼 새 배열을 만든다
  function setClosedAs(id: number, closedAs: ClosedReason | null) {
    setKeepings(
      keepings.map((keeping) => (keeping.id === id ? { ...keeping, closedAs } : keeping)),
    )
  }

  function handleClose(id: number, reason: ClosedReason) {
    setClosedAs(id, reason)
  }

  function handleRestore(id: number) {
    setClosedAs(id, null)
  }

  // 보관 중인 병과 보관이 끝난 병을 나눈 뒤, 검색어로 한 번 더 거른다
  const stored = keepings.filter((keeping) => isStored(keeping))
  const closed = keepings.filter((keeping) => !isStored(keeping))
  const shownStored = searchByCustomer(stored, query)
  const shownClosed = searchByCustomer(closed, query)

  const isSearching = query.trim() !== ''

  return (
    <main>
      <h1>Bar Keeper</h1>
      <p className="notice">
        개발 중 · 손님 정보는 모두 테스트용 가짜 데이터입니다. 등록·처리한 내용은 아직 저장되지
        않아 새로고침하면 사라집니다.
      </p>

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

      {page === '보관 중' && (
        <>
          <details className="form-toggle">
            <summary>키핑 등록</summary>
            <KeepingForm today={today} onAdd={handleAdd} />
          </details>

          <h2>보관 중 {isSearching && `· 검색 결과 ${shownStored.length}병`}</h2>
          <KeepingList
            keepings={shownStored}
            today={today}
            emptyMessage={isSearching ? '검색된 병이 없습니다.' : '보관 중인 병이 없습니다.'}
            onClose={handleClose}
          />
        </>
      )}

      {page === '지난 기록' && (
        <>
          <h2>지난 기록 {isSearching && `· 검색 결과 ${shownClosed.length}병`}</h2>
          <p className="notice">
            소진·폐기 처리한 병입니다. 잘못 처리했다면 취소 버튼으로 보관 중으로 되돌릴 수 있습니다.
          </p>
          <KeepingList
            keepings={shownClosed}
            today={today}
            emptyMessage={isSearching ? '검색된 기록이 없습니다.' : '지난 기록이 없습니다.'}
            onRestore={handleRestore}
          />
        </>
      )}
    </main>
  )
}

export default App
