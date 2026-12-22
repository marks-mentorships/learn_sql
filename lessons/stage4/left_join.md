# LEFT JOIN: keep the rows without a match

## Keep every row on the left

Two cities have no listings. An inner join drops them. A **left join** keeps every row of the left table, the one before `LEFT JOIN`. Where nothing matches, the columns of the right table are NULL.

```sql
SELECT c.name AS city, l.id, l.title
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
WHERE c.region = 'North'
ORDER BY c.id, l.id;
```

```text
┌───────────┬───────┬────────────────────────┐
│   city    │  id   │         title          │
│  varchar  │ int32 │        varchar         │
├───────────┼───────┼────────────────────────┤
│ Hanoi     │     1 │ Old Quarter Loft       │
│ Hanoi     │     2 │ Lakeside Room          │
│ Hanoi     │     3 │ West Lake Family House │
│ Hanoi     │     4 │ Train Street Studio    │
│ Hanoi     │    22 │ Tiny Lakehouse         │
│ Hai Phong │  NULL │ NULL                   │
│ Sa Pa     │  NULL │ NULL                   │
└───────────┴───────┴────────────────────────┘
```

![Hanoi matches five listings. Hai Phong and Sa Pa match nothing, so their listing side is NULL. For such a city COUNT(*) gives 1 and COUNT(l.id) gives 0.](../../images/stage4/left_join/01_keep_left.png)

## Find what is missing

To see only the rows without a match, keep the rows where the right table's `id` is NULL. This is called an **anti-join**.

```sql
SELECT c.name AS city
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
WHERE l.id IS NULL
ORDER BY c.name;
```

```text
┌───────────┐
│   city    │
│  varchar  │
├───────────┤
│ Hai Phong │
│ Sa Pa     │
└───────────┘
```

Use `IS NULL`. `l.id = NULL` is never true and returns no rows.

## Count zeros correctly

`COUNT(*)` counts rows. A city with no listings still has one row, so it counts as 1. `COUNT(l.id)` counts only the values that are not NULL, so it gives 0.

```sql
SELECT c.name, COUNT(*) AS wrong_count, COUNT(l.id) AS listings
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
WHERE c.region = 'North'
GROUP BY c.name
ORDER BY c.name;
```

```text
┌───────────┬─────────────┬──────────┐
│   name    │ wrong_count │ listings │
│  varchar  │    int64    │  int64   │
├───────────┼─────────────┼──────────┤
│ Hai Phong │           1 │        0 │
│ Hanoi     │           5 │        5 │
│ Sa Pa     │           1 │        0 │
└───────────┴─────────────┴──────────┘
```

## ON or WHERE

Say you want every city, with its listings above 90 dollars a night if it has any. The price is a condition on the right table. Put it in `ON`:

```sql
SELECT c.name AS city, l.title
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id AND l.price_per_night > 90
ORDER BY c.id, l.id;
```

```text
┌──────────────────┬─────────────────────┐
│       city       │        title        │
│     varchar      │       varchar       │
├──────────────────┼─────────────────────┤
│ Hanoi            │ NULL                │
│ Ho Chi Minh City │ NULL                │
│ Da Nang          │ My Khe Villa        │
│ Da Nang          │ Han River Penthouse │
│ Hoi An           │ NULL                │
│ Hue              │ Garden Villa Hue    │
│ Da Lat           │ NULL                │
│ Hai Phong        │ NULL                │
│ Sa Pa            │ NULL                │
└──────────────────┴─────────────────────┘
```

All 8 cities are there. Now move the same condition to `WHERE`:

```sql
SELECT c.name AS city, l.title
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
WHERE l.price_per_night > 90
ORDER BY c.id, l.id;
```

```text
┌─────────┬─────────────────────┐
│  city   │        title        │
│ varchar │       varchar       │
├─────────┼─────────────────────┤
│ Da Nang │ My Khe Villa        │
│ Da Nang │ Han River Penthouse │
│ Hue     │ Garden Villa Hue    │
└─────────┴─────────────────────┘
```

`ON` decides which rows match. `WHERE` filters the result after the join. In a city with no match the price is NULL, and `NULL > 90` is not true, so `WHERE` removes the row. The left join now acts like an inner join.

So:

- A condition that limits which **right** rows match goes in `ON`.
- A condition on the **left** table, such as `c.region = 'North'`, goes in `WHERE`.
- The test for a missing match, `l.id IS NULL`, also goes in `WHERE`. It must run after the join.

## More than one join

A later plain `JOIN` that uses the right table can remove the rows you just kept. The NULL in `l.id` matches nothing. When you chain from a left-joined table, use `LEFT JOIN` again.

## Direction

`RIGHT JOIN` does the same from the other side: it keeps every row of the table after the word `JOIN`. `FROM listings AS l RIGHT JOIN cities AS c` keeps every city. Most teams write only `LEFT JOIN` and put the table they want to keep first.

## Common mistakes

**Filtering the right table in `WHERE`.** After `LEFT JOIN listings`, a line such as `WHERE l.is_active` removes the cities you wanted to keep.

**Testing the wrong column for NULL.** To find listings nobody booked, test the key `b.id`. A column such as `b.rating` is also NULL on many real bookings. With `WHERE b.rating IS NULL`, every one of the 24 listings comes back, but only 3 have no booking.

**Using `COUNT(*)` for zeros.** Count the `id` of the right table.

Press `n` to move on.
