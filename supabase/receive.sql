-- ========== 입고 처리 ==========
-- owner.sql까지 실행한 뒤에 실행한다.
--
-- 입고 처리는 두 가지 일이다: 발주에 입고 시각을 적고, 발주한 품목의 재고 수량을 올린다.
-- 앱에서 요청을 따로따로 보내면, 중간에 하나가 실패했을 때
-- "입고 완료인데 재고는 일부만 늘어난" 상태가 남는다.
-- 함수 하나로 묶으면 한 트랜잭션 안에서 실행되어, 전부 되거나 전부 안 된다.

create function receive_order(p_order_id bigint)
returns orders
language plpgsql
security invoker          -- 부른 사용자의 권한으로 실행. RLS가 적용되어 자기 매장의 발주·재고만 바뀐다
set search_path = public
as $$
declare
  v_order orders;
begin
  -- 아직 입고 처리하지 않았고 지우지 않은 발주만 대상이다.
  -- 그래서 같은 발주를 두 번 눌러도 재고가 두 번 늘지 않는다.
  update orders
  set received_at = now()
  where id = p_order_id
    and received_at is null
    and deleted_at is null
  returning * into v_order;

  if not found then
    raise exception '입고 처리할 수 없는 발주입니다.';
  end if;

  -- lines(jsonb 배열)를 행으로 펼쳐서, 품목마다 주문 수량만큼 재고를 올린다.
  -- 재고에서 지운 품목은 건너뛴다.
  update items as i
  set quantity = i.quantity + l.quantity
  from jsonb_to_recordset(v_order.lines) as l("itemId" bigint, quantity numeric)
  where i.id = l."itemId"
    and i.deleted_at is null;

  return v_order;
end;
$$;

revoke execute on function receive_order(bigint) from public, anon;
grant execute on function receive_order(bigint) to authenticated;
