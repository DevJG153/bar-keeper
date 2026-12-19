// 머리말에서 고를 수 있는 페이지
export const SECTIONS = ['키핑', '재고', '발주'] as const
export type Section = (typeof SECTIONS)[number]
