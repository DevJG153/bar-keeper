import { useState } from 'react'
import KeepingForm from '../components/KeepingForm'
import KeepingList from '../components/KeepingList'
import type { KeepingState } from '../hooks/useKeepings'
import type { Item } from '../lib/item'
import { isStored, searchByCustomer, todayString } from '../lib/keeping'

type Props = {
  isLoggedIn: boolean
  // 키핑 데이터는 App이 한 번만 불러와서 홈과 키핑 페이지에 함께 넘겨준다
  keepingState: KeepingState
  // 등록할 때 주류 이름을 추천하는 데 쓴다
  items: Item[]
}

// 목록 화면 안의 탭
type Tab = '보관 중' | '지난 기록'

/** 키핑 페이지: 등록, 이름 검색, 상태 표시, 소진·폐기 처리와 취소 */
function KeepingPage({ isLoggedIn, keepingState, items }: Props) {
  const today = todayString()
  const { keepings, loading, error, add, setClosedAs } = keepingState

  const [tab, setTab] = useState<Tab>('보관 중')
  const [query, setQuery] = useState('')

  // 보관 중인 병과 보관이 끝난 병을 나눈 뒤, 검색어로 한 번 더 거른다
  const stored = keepings.filter((keeping) => isStored(keeping))
  const closed = keepings.filter((keeping) => !isStored(keeping))
  const shownStored = searchByCustomer(stored, query)
  const shownClosed = searchByCustomer(closed, query)

  const isSearching = query.trim() !== ''

  return (
    <>
      <section className="page-head">
        <h1>키핑 보틀</h1>
        <p className="page-sub">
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
            className={tab === '보관 중' ? 'tab tab-active' : 'tab'}
            onClick={() => setTab('보관 중')}
          >
            보관 중 {stored.length}
          </button>
          <button
            type="button"
            className={tab === '지난 기록' ? 'tab tab-active' : 'tab'}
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
            <KeepingForm today={today} items={items} onAdd={add} />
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
            소진·폐기 처리한 병입니다. 잘못 처리했다면 취소 버튼으로 보관 중으로 되돌릴 수 있습니다.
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
  )
}

export default KeepingPage
