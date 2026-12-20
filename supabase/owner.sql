-- ========== 매장별 데이터 분리 ==========
-- schema.sql, items.sql, orders.sql(필요하면 seed 파일까지)을 실행한 뒤에 실행한다.
--
-- 매장마다 취급하는 술과 손님이 다르므로, 계정(매장)마다 자기 데이터만 보여야 한다.
-- 모든 행에 "어느 계정의 것인지"(owner_id)를 적고, 행 단위 보안(RLS)으로 자기 행만 통과시킨다.
-- 화면 코드에서 거르는 것이 아니라 데이터베이스가 막기 때문에,
-- 누가 API를 직접 호출해도 다른 매장의 데이터는 읽거나 고칠 수 없다.

-- 1) 주인 열을 추가한다.
--    기본값 auth.uid()는 "지금 요청을 보낸 로그인 사용자의 id"다.
--    그래서 앱이 행을 등록할 때 owner_id를 따로 보내지 않아도 자동으로 채워진다.
alter table keepings add column owner_id uuid references auth.users (id) default auth.uid();
alter table items    add column owner_id uuid references auth.users (id) default auth.uid();
alter table orders   add column owner_id uuid references auth.users (id) default auth.uid();

-- 2) 이미 있던 행은 주인이 비어 있다. 가장 먼저 만든 계정(원래 쓰던 매장 계정)의 것으로 한다.
update keepings set owner_id = (select id from auth.users order by created_at limit 1) where owner_id is null;
update items    set owner_id = (select id from auth.users order by created_at limit 1) where owner_id is null;
update orders   set owner_id = (select id from auth.users order by created_at limit 1) where owner_id is null;

-- 3) 주인 없는 행은 만들 수 없게 한다.
alter table keepings alter column owner_id set not null;
alter table items    alter column owner_id set not null;
alter table orders   alter column owner_id set not null;

-- 자기 행만 찾는 조회가 매번 일어나므로 색인을 둔다.
create index keepings_owner_id_idx on keepings (owner_id);
create index items_owner_id_idx    on items (owner_id);
create index orders_owner_id_idx   on orders (owner_id);

-- 4) 접근 규칙을 "로그인한 사용자는 모두 통과"에서 "자기 행만 통과"로 바꾼다.
--    using: 읽거나 고칠 수 있는 행의 조건
--    with check: 새로 넣거나 고친 뒤의 행이 지켜야 하는 조건 (남의 owner_id로 바꿔 넣는 것을 막는다)
drop policy "로그인한 사용자만 키핑 기록을 다룬다" on keepings;
drop policy "로그인한 사용자만 재고를 다룬다" on items;
drop policy "로그인한 사용자만 발주 내역을 다룬다" on orders;

create policy "자기 매장의 키핑 기록만 다룬다"
  on keepings
  for all
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "자기 매장의 재고만 다룬다"
  on items
  for all
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "자기 매장의 발주 내역만 다룬다"
  on orders
  for all
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
