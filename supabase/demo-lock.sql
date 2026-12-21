-- ========== 체험용 계정 잠금 ==========
-- 체험용 계정은 비밀번호가 README에 공개되어 있다.
-- 누군가 로그인해서 비밀번호나 이메일을 바꿔 버리면 다른 사람은 더 이상 들어올 수 없다.
-- 그래서 이 계정만은 이메일과 비밀번호가 바뀌지 않게 한다.
--
-- 오류를 내는 대신 "바꾸려던 값을 원래 값으로 되돌려" 저장한다.
-- auth.users는 로그인할 때마다 고쳐지는 표라서(마지막 로그인 시각 등),
-- 여기서 오류를 내면 로그인 자체가 막힐 수 있기 때문이다.
--
-- 이 계정의 비밀번호를 정말 바꿔야 할 때는 먼저 아래 트리거를 끈다:
--   alter table auth.users disable trigger keep_demo_account_locked;

create function public.keep_demo_account_locked()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.email = 'demo@example.com' then
    new.email := old.email;
    new.encrypted_password := old.encrypted_password;
  end if;
  return new;
end;
$$;

create trigger keep_demo_account_locked
  before update on auth.users
  for each row
  execute function public.keep_demo_account_locked();
