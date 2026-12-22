// 매장 규칙: 키핑 기한은 2개월
export const KEEPING_MONTHS = 2

/** 키핑 보틀 한 병의 기록 */
export type Keeping = {
  id: number
  customerName: string // 손님 이름
  phoneLast4: string // 전화번호 뒷 4자리 (동명이인 구분용)
  liquor: string // 술 종류
  keptOn: string // 키핑한 날짜 'YYYY-MM-DD'
  expiresOn: string // 만료일 'YYYY-MM-DD'. 기본은 키핑일 + 2개월이지만 매장 사정으로 다르게 정할 수 있다
  staff: string // 보관 담당자
  location: string // 보관 위치
  closedAs: ClosedReason | null // 보관이 끝난 사유. 아직 보관 중이면 null
}

// 등록 폼이 만들어 주는 값. id는 저장할 때 붙고, 새 병은 항상 보관 중이라 closedAs가 없다
export type NewKeeping = Omit<Keeping, 'id' | 'closedAs'>

// 보관이 끝난 사유: 손님이 다 마심(소진) 또는 기한이 지나 폐기
export type ClosedReason = '소진' | '폐기'

/** 아직 매장에 보관 중인 병인지 알려준다 */
export function isStored(keeping: Keeping): boolean {
  return keeping.closedAs === null
}

/**
 * 손님 이름에 검색어가 들어 있는 병만 골라 돌려준다.
 * 검색어가 비어 있으면 전부 돌려준다. 앞뒤 공백과 영문 대소문자는 무시한다.
 */
export function searchByCustomer(keepings: Keeping[], query: string): Keeping[] {
  const keyword = query.trim().toLowerCase()
  if (keyword === '') return keepings

  return keepings.filter((keeping) => keeping.customerName.toLowerCase().includes(keyword))
}

/**
 * 'YYYY-MM-DD' 형식이면서 실제로 있는 날짜인지 확인한다.
 * 날짜 입력 칸은 연도에 5자리 이상(예: '202610-12-12')도 받을 수 있어서 저장 전에 걸러낸다.
 */
export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12) return false
  return day >= 1 && day <= lastDayOfMonth(year, month)
}

/** 오늘 날짜를 'YYYY-MM-DD' 문자열로 돌려준다 (기기의 현지 시간 기준) */
export function todayString(): string {
  const now = new Date()
  return formatDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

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

// 만료일까지 이 일수 이하로 남으면 "임박"으로 본다
export const EXPIRING_SOON_DAYS = 7

// 키핑 보틀의 상태는 이 세 가지 중 하나만 될 수 있다
export type KeepingStatus = '정상' | '임박' | '만료'

/**
 * 만료일과 오늘 날짜를 받아 키핑 보틀의 상태를 돌려준다.
 * 만료일 당일까지는 유효하고, 다음 날부터 '만료'다.
 */
export function getKeepingStatus(expiryDate: string, today: string): KeepingStatus {
  const daysLeft = daysBetween(today, expiryDate)

  if (daysLeft < 0) return '만료'
  if (daysLeft <= EXPIRING_SOON_DAYS) return '임박'
  return '정상'
}

/** 기한까지 남은 날을 화면에 보여줄 글로 바꾼다. 예: '4일 남음', '오늘까지', '9일 지남' */
export function formatDaysLeft(expiryDate: string, today: string): string {
  const daysLeft = daysBetween(today, expiryDate)

  if (daysLeft === 0) return '오늘까지'
  return daysLeft > 0 ? `${daysLeft}일 남음` : `${-daysLeft}일 지남`
}

/** 'YYYY-MM-DD'를 라벨에 크게 적을 짧은 날짜로 바꾼다. 예: '2026-12-13' → '12.13' */
export function formatShortDate(date: string): string {
  return date.slice(5).replace('-', '.')
}

const MS_PER_DAY = 24 * 60 * 60 * 1000 // 하루를 밀리초로

/**
 * 날짜에 며칠을 더한 날짜를 돌려준다. 음수를 주면 그만큼 앞선 날짜다.
 * 예: ('2026-12-30', 3) → '2027-01-02'
 */
export function addDays(date: string, days: number): string {
  // UTC 자정 기준으로 계산하고 다시 'YYYY-MM-DD'만 잘라 낸다
  return new Date(Date.parse(date) + days * MS_PER_DAY).toISOString().slice(0, 10)
}

/** from에서 to까지 며칠인지 돌려준다. to가 더 과거면 음수 */
function daysBetween(from: string, to: string): number {
  // 'YYYY-MM-DD' 문자열은 Date.parse가 UTC 자정으로 해석하므로 시간대 영향을 받지 않는다
  return Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY)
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
