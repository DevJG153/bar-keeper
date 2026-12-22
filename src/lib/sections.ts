// 머리말에서 고를 수 있는 페이지. 적힌 순서대로 왼쪽부터 보인다.
// 가장 자주 여는 키핑을 맨 앞에 두고, 이어서 쓰는 재고와 발주를 붙여 둔다
export const SECTIONS = ['키핑', '재고', '발주'] as const
export type Section = (typeof SECTIONS)[number]

// 지금 보고 있는 페이지. 홈은 메뉴 맨 앞에 "오늘"로 보이고, 앱 이름을 눌러도 간다
export type Page = '홈' | Section
