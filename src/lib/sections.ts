// 머리말에서 고를 수 있는 페이지. 적힌 순서대로 왼쪽부터 보인다
export const SECTIONS = ['발주', '키핑', '재고'] as const
export type Section = (typeof SECTIONS)[number]
