-- 칵테일용 주류 17개 품목.
-- 품목과 분류는 실제 매장에서 관리하던 목록을 따르고, 수량과 기준 수량은 임시 값이다.
-- items.sql을 실행한 뒤 SQL Editor에서 실행한다.

insert into items (category, name, unit, quantity, min_quantity) values
  ('칵테일용 주류', 'Bacardi Rum',                        '병',   2, 1),
  ('칵테일용 주류', 'Smirnoff Red Vodka',                 '병',   2, 1),
  ('칵테일용 주류', 'Peachtree',                          '병',   2, 1),
  ('칵테일용 주류', 'Campari',                            '병',   2, 1),
  ('칵테일용 주류', 'Lime Juice',                         '병',   2, 1),
  ('칵테일용 주류', 'Kahlua',                             '병',   2, 1),
  ('칵테일용 주류', 'De Kuyper Triple Sec',               '병',   2, 1),
  ('칵테일용 주류', 'Cointreau',                          '병',   2, 1),
  ('칵테일용 주류', 'Apple Pucker',                       '병',   2, 1),
  ('칵테일용 주류', 'Malibu',                             '병',   2, 1),
  ('칵테일용 주류', 'Bols Banana Liqueur',                '병',   2, 1),
  ('칵테일용 주류', 'Bols Cherry Liqueur',                '병',   2, 1),
  ('칵테일용 주류', 'Midori',                             '병',   2, 1),
  ('칵테일용 주류', 'De Kuyper Blue Curacao',             '병',   2, 1),
  ('칵테일용 주류', 'Blended Whisky (The Famous Grouse)', '병',   2, 1),
  ('칵테일용 주류', 'Angostura Bitters',                  '병',   2, 1),
  ('칵테일용 주류', 'La Perruche Sugar Cubes',            '박스', 2, 1);
