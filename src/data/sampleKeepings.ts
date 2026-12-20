import { addDays, calcExpiryDate } from '../lib/keeping'
import type { Keeping } from '../lib/keeping'

/**
 * 체험 모드용 샘플 데이터.
 *
 * - 손님 이름, 전화번호 뒷자리, 담당자, 보관 위치는 모두 가짜 값이다.
 * - 보관 중인 6병은 "오늘"을 기준으로 날짜를 만든다. 날짜를 고정해 두면
 *   시간이 지나면서 전부 만료로 바뀌어, 체험하는 사람이 임박·정상 상태를 볼 수 없기 때문이다.
 * - 보관이 끝난 8병은 지난 기록이라 날짜를 고정해 둔다.
 */

// 보관 중인 병: [며칠 전에 키핑했는지, 손님, 전화 뒷자리, 술, 담당자, 위치]
// 키핑 기한이 2개월(59~62일)이므로 70·65일 전은 만료, 57·55일 전은 임박, 30·10일 전은 정상이 된다
const STORED: [number, string, string, string, string, string][] = [
  [70, '임테스트', '0009', '글렌피딕 15년', '담당자A', 'D-1'],
  [65, '한테스트', '0010', '맥켈란 12년 셰리 오크', '담당자B', 'D-2'],
  [57, '오테스트', '0011', '발베니 14년', '담당자A', 'D-3'],
  [55, '서테스트', '0012', '글렌리벳 15년', '담당자B', 'E-1'],
  [30, '신테스트', '0013', '글렌모렌지 12년', '담당자A', 'E-2'],
  [10, '권테스트', '0014', '싱글톤 15년', '담당자B', 'E-3'],
]

/** 오늘 날짜('YYYY-MM-DD')를 받아 체험 모드의 키핑 목록을 만든다 */
export function buildSampleKeepings(today: string): Keeping[] {
  const stored: Keeping[] = STORED.map(
    ([daysAgo, customerName, phoneLast4, liquor, staff, location], index) => {
      const keptOn = addDays(today, -daysAgo)
      return {
        id: closedKeepings.length + index + 1,
        customerName,
        phoneLast4,
        liquor,
        keptOn,
        expiresOn: calcExpiryDate(keptOn),
        staff,
        location,
        closedAs: null,
      }
    },
  )

  return [...stored, ...closedKeepings]
}

// 손님이 다 마셔서 보관이 끝난 기록. 술 종류와 날짜는 실제 매장 기록의 형식을 따른다
const closedKeepings: Keeping[] = [
  {
    id: 1,
    customerName: '김테스트',
    phoneLast4: '0001',
    liquor: '오반 14년',
    keptOn: '2026-02-27',
    expiresOn: '2026-04-27',
    staff: '담당자A',
    location: 'A-1',
    closedAs: '소진',
  },
  {
    id: 2,
    customerName: '이테스트',
    phoneLast4: '0002',
    liquor: '러셀 싱글배럴',
    keptOn: '2026-03-26',
    // 2개월 규칙대로면 05-26이지만, 매장 폐업일 때문에 만료일을 앞당긴 예외 기록
    expiresOn: '2026-05-05',
    staff: '담당자B',
    location: 'A-2',
    closedAs: '소진',
  },
  {
    id: 3,
    customerName: '박테스트',
    phoneLast4: '0003',
    liquor: '호세쿠엘보 레포사도',
    keptOn: '2025-11-09',
    expiresOn: '2026-01-09',
    staff: '담당자A',
    location: 'A-3',
    closedAs: '소진',
  },
  {
    id: 4,
    customerName: '최테스트',
    phoneLast4: '0004',
    liquor: '불렛 버번',
    keptOn: '2025-10-29',
    expiresOn: '2025-12-29',
    staff: '담당자B',
    location: 'B-1',
    closedAs: '소진',
  },
  {
    id: 5,
    customerName: '정테스트',
    phoneLast4: '0005',
    liquor: '발베니 12년 더블우드',
    keptOn: '2025-10-15',
    expiresOn: '2025-12-15',
    staff: '담당자A',
    location: 'B-2',
    closedAs: '소진',
  },
  {
    id: 6,
    customerName: '강테스트',
    phoneLast4: '0006',
    liquor: '달모어 15년',
    keptOn: '2025-10-13',
    expiresOn: '2025-12-13',
    staff: '담당자B',
    location: 'B-3',
    closedAs: '소진',
  },
  {
    id: 7,
    customerName: '조테스트',
    phoneLast4: '0007',
    liquor: '헤네시 V.S.O.P',
    keptOn: '2025-10-06',
    expiresOn: '2025-12-06',
    staff: '담당자A',
    location: 'C-1',
    closedAs: '소진',
  },
  {
    id: 8,
    customerName: '윤테스트',
    phoneLast4: '0008',
    liquor: '잭 다니엘 올드 넘버 7',
    keptOn: '2025-10-06',
    expiresOn: '2025-12-06',
    staff: '담당자B',
    location: 'C-2',
    closedAs: '소진',
  },
]
