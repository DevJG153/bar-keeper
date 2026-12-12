// 매장 규칙: 키핑 기한은 2개월
export const KEEPING_MONTHS = 2

/**
 * 키핑한 날짜를 받아 만료일을 돌려준다.
 * 날짜는 'YYYY-MM-DD' 형식의 문자열로 주고받는다. 예: '2026-12-12'
 *
 * 2개월 뒤에 같은 날짜가 없으면(예: 12월 31일 → 2월 31일은 없음)
 * 그 달의 마지막 날을 만료일로 한다.
 */
export function calcExpiryDate(keptOn: string): string {
  // '2026-12-31' → [2026, 12, 31]
  const [year, month, day] = keptOn.split('-').map(Number)

  // 1월을 0으로 세는 방식으로 바꿔서 더한다 (12월 = 11, 더하면 13)
  const monthIndex = month - 1 + KEEPING_MONTHS
  const expiryYear = year + Math.floor(monthIndex / 12) // 13 / 12 → 1년 넘어감
  const expiryMonth = (monthIndex % 12) + 1 // 13 % 12 = 1 → 2월

  // 만료 달의 마지막 날보다 크면 마지막 날로 맞춘다
  const lastDay = lastDayOfMonth(expiryYear, expiryMonth)
  const expiryDay = Math.min(day, lastDay)

  return formatDate(expiryYear, expiryMonth, expiryDay)
}

/** 해당 연·월의 마지막 날짜(28~31)를 돌려준다. month는 1~12 */
function lastDayOfMonth(year: number, month: number): number {
  // Date는 월을 0부터 세므로 (year, month)는 "다음 달"을 뜻하고,
  // 날짜에 0을 넣으면 "다음 달 1일의 하루 전" = 이번 달 마지막 날이 된다
  return new Date(year, month, 0).getDate()
}

/** 숫자 연·월·일을 'YYYY-MM-DD' 문자열로 만든다. 예: (2027, 2, 8) → '2027-02-08' */
function formatDate(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}
