-- ========== 재고 품목 테이블 ==========
-- Supabase 대시보드의 SQL Editor에 붙여넣어 실행한다.

create table items (
  id           bigint generated always as identity primary key,
  category     text not null check (category in (
                 '싱글몰트 위스키', '블렌디드 위스키', '아메리칸 위스키',
                 '재패니즈 위스키', '아이리시 위스키',
                 '꼬냑', '데낄라', '맥주', '리큐르·베이스')),                  -- 분류
  name         text not null,                                              -- 품목 이름 (영문)
  name_ko      text not null default '',                                   -- 한글 이름 (검색·표시용)
  unit         text not null check (unit in ('병', '개', 'kg', '팩', '박스')), -- 세는 단위
  quantity     numeric(10, 1) not null default 0 check (quantity >= 0),     -- 현재 수량 (소수 첫째 자리까지)
  min_quantity numeric(10, 1) not null default 0 check (min_quantity >= 0), -- 기준 수량. 현재 수량이 이 값 이하이면 발주 필요
  supplier     text not null default '',                                   -- 공급처
  deleted_at   timestamptz,                                                -- 지운 시각. 비어 있으면 지우지 않은 품목 (복구를 위해 행은 남긴다)
  created_at   timestamptz not null default now()
);

-- 로그인한 사용자에게 조회·등록·수정 권한을 준다. 삭제 권한은 주지 않는다.
-- "품목 전체 지우기"는 행을 없애지 않고 deleted_at에 시각만 적으므로(수정), 삭제 권한이 필요 없다.
grant select, insert, update on items to authenticated;

-- 행 단위 보안(RLS): 로그인한 사용자만 통과한다.
alter table items enable row level security;

create policy "로그인한 사용자만 재고를 다룬다"
  on items
  for all
  to authenticated
  using (true)
  with check (true);
