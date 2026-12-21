-- ========== 분류 이름 변경: '칵테일용 주류' → '리큐르·베이스' ==========
-- 이미 만들어 둔 데이터베이스에만 필요하다. 새로 만드는 경우 items.sql에 새 이름이 들어 있다.
--
-- 분류는 check 제약으로 정해진 값만 받는다. 그래서 순서가 중요하다:
-- 제약을 먼저 풀고 → 행을 고치고 → 새 이름으로 제약을 다시 건다.
-- 한 트랜잭션으로 묶어, 중간에 실패하면 제약이 풀린 채로 남지 않게 한다.

begin;

alter table items drop constraint items_category_check;

update items         set category = '리큐르·베이스' where category = '칵테일용 주류';
update default_items set category = '리큐르·베이스' where category = '칵테일용 주류';

alter table items add constraint items_category_check check (category in (
  '싱글몰트 위스키', '블렌디드 위스키', '아메리칸 위스키',
  '재패니즈 위스키', '아이리시 위스키',
  '꼬냑', '데낄라', '맥주', '리큐르·베이스'));

commit;
