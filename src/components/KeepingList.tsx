import { getKeepingStatus } from '../lib/keeping'
import type { Keeping } from '../lib/keeping'

type Props = {
  keepings: Keeping[]
  today: string
  emptyMessage: string
}

/** 키핑 보틀 목록. 만료일이 빠른 병이 위에 오도록 보여준다. */
function KeepingList({ keepings, today, emptyMessage }: Props) {
  if (keepings.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }

  // 원본 배열을 바꾸지 않도록 복사한 뒤 만료일 순으로 정렬한다
  const sorted = [...keepings].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))

  return (
    <ul className="keeping-list">
      {sorted.map((keeping) => {
        // 보관이 끝난 병은 끝난 사유를, 보관 중인 병은 날짜로 판정한 상태를 보여준다
        const label = keeping.closedAs ?? getKeepingStatus(keeping.expiresOn, today)

        return (
          <li key={keeping.id} className="keeping-item">
            <div className="keeping-head">
              <strong>{keeping.liquor}</strong>
              <span className={`badge badge-${label}`}>{label}</span>
            </div>
            <div className="keeping-meta">
              {keeping.customerName} ({keeping.phoneLast4}) · 위치 {keeping.location}
            </div>
            <div className="keeping-meta">
              {keeping.keptOn} ~ {keeping.expiresOn} · {keeping.staff}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default KeepingList
