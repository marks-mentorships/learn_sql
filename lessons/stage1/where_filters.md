# WHERE: keep the rows you need

A guest does not want all 24 listings. She wants the cheap ones in one city. `WHERE` tests each row and keeps the rows where the test is true. It comes after `FROM` and before `ORDER BY`.

## Compare

The comparisons are `=`, `<>` (not equal), `<`, `<=`, `>` and `>=`. Text goes in single quotes.

```sql
SELECT name, region
FROM cities
WHERE region <> 'North'
ORDER BY name;
```

```text
┌──────────────────┬─────────┐
│       name       │ region  │
│     varchar      │ varchar │
├──────────────────┼─────────┤
│ Da Lat           │ Central │
│ Da Nang          │ Central │
│ Ho Chi Minh City │ South   │
│ Hoi An           │ Central │
│ Hue              │ Central │
└──────────────────┴─────────┘
```

## AND before OR

`AND` keeps a row when both tests are true. `OR` keeps a row when at least one is true.

SQL reads `AND` before `OR`. So `a OR b AND c` means `a OR (b AND c)`. City 1 is Hanoi and city 2 is Ho Chi Minh City:

```sql
SELECT id, title, city_id, price_per_night
FROM listings
WHERE city_id = 1 OR city_id = 2 AND price_per_night < 50
ORDER BY id;
```

```text
┌───────┬────────────────────────┬─────────┬─────────────────┐
│  id   │         title          │ city_id │ price_per_night │
│ int32 │        varchar         │  int32  │  decimal(10,2)  │
├───────┼────────────────────────┼─────────┼─────────────────┤
│     1 │ Old Quarter Loft       │       1 │           42.00 │
│     2 │ Lakeside Room          │       1 │           35.00 │
│     3 │ West Lake Family House │       1 │           88.00 │
│     4 │ Train Street Studio    │       1 │           29.50 │
│     5 │ District 1 Studio      │       2 │           48.00 │
│     8 │ Backpacker Room        │       2 │           18.00 │
│    22 │ Tiny Lakehouse         │       1 │           24.00 │
└───────┴────────────────────────┴─────────┴─────────────────┘
```

West Lake Family House costs 88.00 and is still there. The price test belongs to city 2 only.

![Without parentheses, Hanoi listings skip the price test and the listing at 88.00 is kept. With parentheses, both cities go through the price test.](../../images/stage1/where_filters/01_and_before_or.png)

Put parentheses around the `OR`:

```sql
SELECT id, title, city_id, price_per_night
FROM listings
WHERE (city_id = 1 OR city_id = 2) AND price_per_night < 50
ORDER BY id;
```

```text
┌───────┬─────────────────────┬─────────┬─────────────────┐
│  id   │        title        │ city_id │ price_per_night │
│ int32 │       varchar       │  int32  │  decimal(10,2)  │
├───────┼─────────────────────┼─────────┼─────────────────┤
│     1 │ Old Quarter Loft    │       1 │           42.00 │
│     2 │ Lakeside Room       │       1 │           35.00 │
│     4 │ Train Street Studio │       1 │           29.50 │
│     5 │ District 1 Studio   │       2 │           48.00 │
│     8 │ Backpacker Room     │       2 │           18.00 │
│    22 │ Tiny Lakehouse      │       1 │           24.00 │
└───────┴─────────────────────┴─────────┴─────────────────┘
```

`IN` is a shorter way to write two or more `OR` tests on one column. `city_id IN (1, 2)` means `(city_id = 1 OR city_id = 2)`.

A column of type BOOLEAN, such as `is_active`, is already true or false. You can write `WHERE is_active` on its own.

## BETWEEN

`x BETWEEN 50 AND 60` means `x >= 50 AND x <= 60`. Both ends are included.

## LIKE

`LIKE` matches text against a pattern. In the pattern, `%` stands for any run of characters, also none. `_` stands for exactly one character.

```sql
SELECT name
FROM cities
WHERE name LIKE 'H_e';
```

```text
┌─────────┐
│  name   │
│ varchar │
├─────────┤
│ Hue     │
└─────────┘
```

`'Ha%'` means "starts with Ha". `'%Room'` means "ends with Room". `'%Room%'` means "contains Room".

`=` and `LIKE` care about upper and lower case. `name = 'hanoi'` does not find `Hanoi`. To ignore case, compare the lower-case text with a lower-case pattern. This works everywhere:

```sql
SELECT id, title
FROM listings
WHERE lower(title) LIKE '%room%'
ORDER BY id;
```

```text
┌───────┬────────────────────┐
│  id   │       title        │
│ int32 │      varchar       │
├───────┼────────────────────┤
│     2 │ Lakeside Room      │
│     8 │ Backpacker Room    │
│    15 │ Tailor Street Room │
│    18 │ Flower Garden Room │
└───────┴────────────────────┘
```

DuckDB, Postgres and Snowflake also have `ILIKE`, which ignores case: `title ILIKE '%room%'`.

## Aliases in WHERE

Standard SQL does not let `WHERE` use an alias from `SELECT`. DuckDB allows it. Many databases, such as Postgres, do not. Repeat the expression:

```sql
SELECT title, price_per_night * 7 AS week_price
FROM listings
WHERE price_per_night * 7 > 600;
```

## Worked example

Listings in city 3 (Da Nang) from 50 to 60 per night:

```sql
SELECT id, title, price_per_night
FROM listings
WHERE city_id = 3 AND price_per_night BETWEEN 50 AND 60
ORDER BY id;
```

```text
┌───────┬────────────────────┬─────────────────┐
│  id   │       title        │ price_per_night │
│ int32 │      varchar       │  decimal(10,2)  │
├───────┼────────────────────┼─────────────────┤
│     9 │ Beach Bungalow     │           60.00 │
│    10 │ Dragon Bridge Flat │           52.00 │
└───────┴────────────────────┴─────────────────┘
```

- `city_id = 3` keeps the Da Nang listings.
- `AND` adds a second test. Both must be true.
- `BETWEEN 50 AND 60` keeps a price of exactly 50 or 60 too.

## Common mistakes

- **`city_id = 1 OR 2`.** It is not what it says in English. DuckDB reads `2` as a test of its own, and that test is true, so you get all 24 listings. Postgres stops with an error instead. Write `city_id IN (1, 2)`.
- **`LIKE` without `%`.** `title LIKE 'lake'` matches only a title that is exactly `lake`.
- **Double quotes around text.** DuckDB looks for a column with that name:

```text
Binder Error: Referenced column "Hanoi" not found in FROM clause!
Candidate bindings: "name"

LINE 1: SELECT id FROM cities WHERE name = "Hanoi";
                                           ^^^^^^^
```

Press `n` to move on.
