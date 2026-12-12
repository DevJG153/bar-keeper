// 매장 규칙: 키핑 기한은 2개월
export const KEEPING_MONTHS = 2

/**
 * 키핑한 날짜를 받아 만료일을 돌려준다.
 * 날짜는 'YYYY-MM-DD' 형식의 문자열로 주고받는다. 예: '2026-12-12'
 */
export function calcExpiryDate(keptOn: string): string {
  const date = new Date(keptOn)
  date.setMonth(date.getMonth() + KEEPING_MONTHS)
  return date.toISOString().slice(0, 10)
}
