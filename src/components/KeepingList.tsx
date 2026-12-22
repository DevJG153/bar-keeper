import { formatDaysLeft, formatShortDate, getKeepingStatus } from '../lib/keeping'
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

/** 키핑 보틀 목록. 병에 붙이는 라벨처럼 왼쪽에 술과 손님, 오른쪽에 기한을 적는다. 만료일이 빠른 병이 앞에 온다. */
function KeepingList({ keepings, today, emptyMessage, onClose, onRestore }: Props) {
  if (keepings.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }

  // 원본 배열을 바꾸지 않도록 복사한 뒤 만료일 순으로 정렬한다
  const sorted = [...keepings].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))

  return (
    <ul className="label-list">
      {sorted.map((keeping) => {
        // 보관이 끝난 병은 기한이 지났어도 할 일이 아니므로 상태를 따지지 않는다
        const status = keeping.closedAs ? null : getKeepingStatus(keeping.expiresOn, today)
        const expiryYear = keeping.expiresOn.slice(0, 4)

        return (
          <li key={keeping.id} className="label">
            <div className="label-body">
              <div className="label-main">
                <strong className="label-name">{keeping.liquor}</strong>
                <span className="label-line">
                  {keeping.customerName} · {keeping.phoneLast4}
                </span>
                {/* 'D-1' 같은 위치가 만료까지 남은 날짜로 읽히지 않게 앞에 '위치'를 붙인다 */}
                {keeping.location && <span className="label-line">위치 {keeping.location}</span>}
              </div>

              <div className={status === '만료' ? 'label-side label-side-urgent' : 'label-side'}>
                <span>{status === '만료' || status === '임박' ? status : '기한'}</span>
                <time className="label-figure" dateTime={keeping.expiresOn}>
                  {formatShortDate(keeping.expiresOn)}
                </time>
                <span>{keeping.closedAs ?? formatDaysLeft(keeping.expiresOn, today)}</span>
              </div>
            </div>

            <p className="label-note">
              {keeping.keptOn} 키핑
              {/* 해가 바뀌는 병은 오른쪽의 월·일만으로 헷갈릴 수 있어 연도까지 적는다 */}
              {expiryYear !== today.slice(0, 4) && ` · ${expiryYear}년 기한`}
              {keeping.staff && ` · ${keeping.staff}`}
            </p>

            {onClose && (
              <div className="label-actions">
                <button type="button" className="btn" onClick={() => onClose(keeping.id, '소진')}>
                  소진 처리
                </button>
                <button type="button" className="btn" onClick={() => onClose(keeping.id, '폐기')}>
                  폐기 처리
                </button>
              </div>
            )}

            {onRestore && (
              <div className="label-actions">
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
