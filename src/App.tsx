import KeepingList from './components/KeepingList'
import { sampleKeepings } from './data/sampleKeepings'
import { isStored, todayString } from './lib/keeping'

function App() {
  const today = todayString()

  // 보관 중인 병과 보관이 끝난 병을 나눈다
  const stored = sampleKeepings.filter((keeping) => isStored(keeping))
  const closed = sampleKeepings.filter((keeping) => !isStored(keeping))

  return (
    <main>
      <h1>Bar Keeper</h1>
      <p className="notice">개발 중 · 아래 손님 정보는 모두 테스트용 가짜 데이터입니다.</p>

      <h2>보관 중 ({stored.length}병)</h2>
      <KeepingList keepings={stored} today={today} emptyMessage="보관 중인 병이 없습니다." />

      <h2>지난 기록 ({closed.length}병)</h2>
      <KeepingList keepings={closed} today={today} emptyMessage="지난 기록이 없습니다." />
    </main>
  )
}

export default App
