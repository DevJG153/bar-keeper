import type { Keeping } from '../lib/keeping'

/**
 * 화면 개발용 샘플 데이터.
 *
 * - 술 종류와 키핑일·만료일은 실제 매장 기록의 형식을 따른다.
 * - 손님 이름, 전화번호 뒷자리, 담당자, 보관 위치는 모두 가짜 값이다.
 * - 8병 모두 손님이 다 마셔서 보관이 끝난 기록이다.
 */
export const sampleKeepings: Keeping[] = [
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
