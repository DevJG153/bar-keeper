import { getKeepingStatus } from '../lib/keeping'
import type { ClosedReason, Keeping } from '../lib/keeping'

type Props = {
  keepings: Keeping[]
  today: string
  emptyMessage: string
  // 보관 중 목록에서만 넘긴다: 소진·폐기 처리
  onClose?: (id: number, reason: ClosedReason) => void
  // 지난 기록 목록에서만 넘긴다: 잘못 처리한 병을 보관 중으로 되돌리기
  onRestore?: (id: number) => void
}

/** 키핑 보틀 목록. 만료일이 빠른 병이 앞에 오도록 보여준다. */
function KeepingList({ keepings, today, emptyMessage, onClose, onRestore }: Props) {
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
              <span className={`badge badge-${label}`}>{label}</span>
              {/* 'D-1' 같은 위치가 만료까지 남은 날짜로 읽히지 않게 앞에 '위치'를 붙인다 */}
              {keeping.location && (
                <span className="keeping-location">위치 {keeping.location}</span>
              )}
            </div>

            <strong className="keeping-liquor">{keeping.liquor}</strong>
            <div className="keeping-customer">
              {keeping.customerName} · {keeping.phoneLast4}
            </div>

            <dl className="keeping-meta">
              <div>
                <dt>키핑</dt>
                <dd>{keeping.keptOn}</dd>
              </div>
              <div>
                <dt>만료</dt>
                <dd>{keeping.expiresOn}</dd>
              </div>
              <div>
                <dt>담당</dt>
                <dd>{keeping.staff || '-'}</dd>
              </div>
            </dl>

            {onClose && (
              <div className="keeping-actions">
                <button type="button" className="btn" onClick={() => onClose(keeping.id, '소진')}>
                  소진 처리
                </button>
                <button type="button" className="btn" onClick={() => onClose(keeping.id, '폐기')}>
                  폐기 처리
                </button>
              </div>
            )}

            {onRestore && (
              <div className="keeping-actions">
                <button type="button" className="btn" onClick={() => onRestore(keeping.id)}>
                  {keeping.closedAs} 취소
                </button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default KeepingList
