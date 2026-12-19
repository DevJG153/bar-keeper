-- ========== 발주 내역 테이블 ==========
-- Supabase 대시보드의 SQL Editor에 붙여넣어 실행한다.

create table orders (
  id          bigint generated always as identity primary key,
  -- 발주한 품목들. [{ "itemId": 1, "name": "...", "nameKo": "...", "unit": "병", "quantity": 2 }, ...]
  -- 품목 이름을 그때의 값으로 복사해 두어, 나중에 재고에서 이름을 고쳐도 보낸 그대로 남는다.
  lines       jsonb not null,
  received_at timestamptz,                         -- 입고 처리한 시각. 비어 있으면 입고 대기
  deleted_at  timestamptz,                         -- 지운 시각. 비어 있으면 지우지 않은 발주 (행은 남긴다)
  created_at  timestamptz not null default now()   -- 발주한 시각
);

-- 로그인한 사용자에게 조회·등록·수정 권한을 준다. 삭제 권한은 주지 않는다.
grant select, insert, update on orders to authenticated;

-- 행 단위 보안(RLS): 로그인한 사용자만 통과한다.
alter table orders enable row level security;

create policy "로그인한 사용자만 발주 내역을 다룬다"
  on orders
  for all
  to authenticated
  using (true)
  with check (true);
