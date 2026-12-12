-- Supabase 대시보드의 SQL Editor에 붙여넣어 실행한다.

-- ========== 키핑 보틀 테이블 ==========

create table keepings (
  id            bigint generated always as identity primary key, -- 자동으로 1, 2, 3... 번호가 붙는다
  customer_name text not null,                                   -- 손님 이름
  phone_last4   text not null check (phone_last4 ~ '^[0-9]{4}$'), -- 전화번호 뒷 4자리 (숫자 4개만 허용)
  liquor        text not null,                                   -- 술 종류
  kept_on       date not null,                                   -- 키핑한 날짜
  expires_on    date not null check (expires_on >= kept_on),     -- 만료일 (키핑일보다 빠를 수 없다)
  staff         text not null default '',                        -- 보관 담당자
  location      text not null default '',                        -- 보관 위치
  closed_as     text check (closed_as in ('소진', '폐기')),      -- 보관이 끝난 사유. 보관 중이면 null
  created_at    timestamptz not null default now()               -- 기록을 만든 시각
);

-- 손님 이름 검색과 만료일 정렬을 빠르게 하기 위한 색인
create index keepings_customer_name_idx on keepings (customer_name);
create index keepings_expires_on_idx on keepings (expires_on);

-- 로그인한 사용자 역할(authenticated)에게 조회·등록·수정 권한을 준다.
-- 삭제(delete) 권한은 주지 않는다. 앱은 기록을 지우지 않고 closed_as 값만 바꾸기 때문이다.
-- 로그인하지 않은 역할(anon)에게는 아무 권한도 주지 않는다.
grant select, insert, update on keepings to authenticated;

-- 행 단위 보안(RLS)을 켠다. 켜면 아래에서 허용한 경우 말고는 아무도 읽거나 쓸 수 없다.
alter table keepings enable row level security;

-- 로그인한 사용자(매장 계정)만 조회·등록·수정·삭제할 수 있다.
-- 로그인하지 않은 방문자는 이 테이블에 접근할 수 없다.
create policy "로그인한 사용자만 키핑 기록을 다룬다"
  on keepings
  for all
  to authenticated
  using (true)
  with check (true);
