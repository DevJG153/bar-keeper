-- ========== 기본 품목 ==========
-- owner.sql까지 실행한 뒤에 실행한다.
--
-- 새로 가입한 매장은 재고가 비어 있다. 184개를 하나씩 등록하게 둘 수는 없으므로,
-- "기본 품목" 목록을 따로 두고 버튼 한 번으로 자기 매장에 복사할 수 있게 한다.
-- 복사한 뒤에는 그 매장의 것이라, 지우거나 고쳐도 다른 매장과 기본 목록에는 영향이 없다.

-- 1) 기본 품목 표. 수량과 공급처는 매장마다 다르므로 넣지 않는다.
create table default_items (
  id           bigint generated always as identity primary key,
  category     text not null,
  name         text not null,
  name_ko      text not null default '',
  unit         text not null,
  min_quantity numeric(10, 1) not null default 1
);

-- 로그인한 사용자는 읽기만 할 수 있다. 등록·수정 권한은 아무에게도 주지 않는다.
alter table default_items enable row level security;
grant select on default_items to authenticated;

create policy "로그인한 사용자는 기본 품목을 읽을 수 있다"
  on default_items
  for select
  to authenticated
  using (true);

-- 2) 가장 먼저 만든 계정(원래 쓰던 매장 계정)의 품목을 기본 품목으로 복사해 둔다.
--    이 시점의 목록을 한 번 복사하는 것이라, 이후에 그 계정이 품목을 바꿔도 기본 목록은 그대로다.
insert into default_items (category, name, name_ko, unit, min_quantity)
select category, name, name_ko, unit, min_quantity
from items
where owner_id = (select id from auth.users order by created_at limit 1)
  and deleted_at is null
order by category, name;

-- 3) 기본 품목을 자기 매장에 복사하는 함수.
--    security invoker: 함수를 부른 사용자의 권한으로 실행된다. 그래서 RLS가 그대로 적용되어
--    "이미 품목이 있는지"는 자기 매장 것만 보고, 새 행의 owner_id도 기본값으로 자기 계정이 들어간다.
create function load_default_items()
returns setof items
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- 품목이 이미 있는 매장에서 또 부르면 같은 품목이 두 번 들어가므로 막는다
  if exists (select 1 from items where deleted_at is null) then
    raise exception '이미 등록된 품목이 있습니다.';
  end if;

  -- 수량은 아직 세지 않았으므로 임시 값이다. 0으로 넣으면 전부 "발주 필요"로 떠서,
  -- 기준 수량보다 1 많게 넣어 둔다. 실제 수량은 매장에서 세어 고친다.
  return query
    insert into items (category, name, name_ko, unit, quantity, min_quantity)
    select category, name, name_ko, unit, min_quantity + 1, min_quantity
    from default_items
    order by id
    returning *;
end;
$$;

-- 함수는 기본적으로 누구나 실행할 수 있다. 로그인한 사용자만 실행하도록 좁힌다.
revoke execute on function load_default_items() from public, anon;
grant execute on function load_default_items() to authenticated;
