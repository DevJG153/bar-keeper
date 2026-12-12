import KeepingList from './components/KeepingList'
import { sampleKeepings } from './data/sampleKeepings'
import { todayString } from './lib/keeping'

function App() {
  const today = todayString()

  return (
    <main>
      <h1>Bar Keeper</h1>
      <p className="notice">개발 중 · 아래 손님 정보는 모두 테스트용 가짜 데이터입니다.</p>

      <h2>키핑 보틀 ({sampleKeepings.length}병)</h2>
      <KeepingList keepings={sampleKeepings} today={today} />
    </main>
  )
}

export default App
