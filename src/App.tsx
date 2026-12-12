import { useState } from 'react'
import KeepingForm from './components/KeepingForm'
import type { NewKeeping } from './components/KeepingForm'
import KeepingList from './components/KeepingList'
import { sampleKeepings } from './data/sampleKeepings'
import { isStored, todayString } from './lib/keeping'
import type { Keeping } from './lib/keeping'

function App() {
  const today = todayString()

  // 키핑 목록. 처음에는 샘플 데이터로 시작하고, 등록하면 여기에 추가된다
  const [keepings, setKeepings] = useState<Keeping[]>(sampleKeepings)

  function handleAdd(newKeeping: NewKeeping) {
    // 가장 큰 id에 1을 더해 새 id를 만든다
    const nextId = Math.max(0, ...keepings.map((keeping) => keeping.id)) + 1
    const keeping: Keeping = { ...newKeeping, id: nextId, closedAs: null }

    // 기존 배열을 고치지 않고, 새 항목을 더한 새 배열로 바꾼다
    setKeepings([...keepings, keeping])
  }

  // 보관 중인 병과 보관이 끝난 병을 나눈다
  const stored = keepings.filter((keeping) => isStored(keeping))
  const closed = keepings.filter((keeping) => !isStored(keeping))

  return (
    <main>
      <h1>Bar Keeper</h1>
      <p className="notice">
        개발 중 · 손님 정보는 모두 테스트용 가짜 데이터입니다. 등록한 내용은 아직 저장되지 않아
        새로고침하면 사라집니다.
      </p>

      <h2>키핑 등록</h2>
      <KeepingForm today={today} onAdd={handleAdd} />

      <h2>보관 중 ({stored.length}병)</h2>
      <KeepingList keepings={stored} today={today} emptyMessage="보관 중인 병이 없습니다." />

      <h2>지난 기록 ({closed.length}병)</h2>
      <KeepingList keepings={closed} today={today} emptyMessage="지난 기록이 없습니다." />
    </main>
  )
}

export default App
