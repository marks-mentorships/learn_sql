# GROUP BY and HAVING

## One pile per value

An aggregate gives one value for all the rows. Linh wants one value per city, per status, per guest.

`GROUP BY city_id` sorts the rows into one pile per city. Each aggregate then runs once per pile, and each pile becomes one row of the result. Each pile is a **group**.

```sql
SELECT city_id, COUNT(*) AS listings
FROM listings
GROUP BY city_id
ORDER BY city_id;
```

```text
┌─────────┬──────────┐
│ city_id │ listings │
│  int32  │  int64   │
├─────────┼──────────┤
│       1 │        5 │
│       2 │        4 │
│       3 │        5 │
│       4 │        4 │
│       5 │        3 │
│       6 │        3 │
└─────────┴──────────┘
```

The 24 listings became 6 rows, one per city that has listings.

## The rule

Every column in `SELECT` must be in `GROUP BY` or inside an aggregate.

A pile holds many users, so this query has no single `user_id` to show for it:

```sql
SELECT user_id, status, COUNT(*)
FROM bookings
GROUP BY status;
```

```text
Binder Error: column "user_id" must appear in the GROUP BY clause or must be part of an aggregate function.
Either add it to the GROUP BY list, or use ANY_VALUE("user_id") if the exact value of "user_id" is not important.

LINE 1: SELECT user_id, status, COUNT(*)
               ^^^^^^^
```

DuckDB suggests `ANY_VALUE`, which picks one value from the pile. That hides the problem. Usually you want the column in `GROUP BY`, or you do not want the column.

## WHERE and HAVING

`WHERE` filters rows, before they are grouped. `HAVING` filters groups, after.

A count exists only when the groups do. So it cannot go in `WHERE`:

```sql
SELECT status
FROM bookings
WHERE COUNT(*) > 5
GROUP BY status;
```

```text
Binder Error: WHERE clause cannot contain aggregates!

LINE 3: WHERE COUNT(*) > 5
              ^^^^^^^^
```

![Ten bookings, 205 to 214. WHERE guests >= 2 stops three of them. GROUP BY status sorts the other seven into piles: completed 4, confirmed 2, cancelled 1. HAVING COUNT(*) >= 2 stops the cancelled pile. The result has two rows.](../../images/stage3/group_by/01_piles.png)

Here is one query with both, on ten bookings:

```sql
SELECT status, COUNT(*) AS bookings
FROM bookings
WHERE id BETWEEN 205 AND 214
  AND guests >= 2
GROUP BY status
HAVING COUNT(*) >= 2
ORDER BY status;
```

```text
┌───────────┬──────────┐
│  status   │ bookings │
│  varchar  │  int64   │
├───────────┼──────────┤
│ completed │        4 │
│ confirmed │        2 │
└───────────┴──────────┘
```

- `WHERE guests >= 2` is the first gate. It stops bookings 206, 211 and 213, which have 1 guest.
- `GROUP BY status` sorts the other seven into three piles.
- `HAVING COUNT(*) >= 2` is the second gate. It stops the cancelled pile, which holds one booking.

Here is another. It uses both too. Which cities have at least 4 active listings?

```sql
SELECT city_id,
       COUNT(*) AS listings,
       MAX(price_per_night) AS top_price
FROM listings
WHERE is_active
GROUP BY city_id
HAVING COUNT(*) >= 4
ORDER BY city_id;
```

```text
┌─────────┬──────────┬───────────────┐
│ city_id │ listings │   top_price   │
│  int32  │  int64   │ decimal(10,2) │
├─────────┼──────────┼───────────────┤
│       1 │        4 │         88.00 │
│       2 │        4 │         75.00 │
│       3 │        5 │        210.00 │
└─────────┴──────────┴───────────────┘
```

- `WHERE is_active` drops inactive listings, one row at a time.
- `GROUP BY city_id` makes one pile per city.
- `HAVING COUNT(*) >= 4` drops the cities with fewer than 4.

## Count only some rows

How many listings in each city take 6 guests or more, out of how many? A `WHERE max_guests >= 6` would remove the other listings, and the total would be lost.

Use `CASE` inside `SUM`. It gives 1 for a row you want to count and 0 for any other row:

```sql
SELECT city_id,
       COUNT(*) AS listings,
       SUM(CASE WHEN max_guests >= 6 THEN 1 ELSE 0 END) AS large
FROM listings
GROUP BY city_id
ORDER BY city_id;
```

```text
┌─────────┬──────────┬────────┐
│ city_id │ listings │ large  │
│  int32  │  int64   │ int128 │
├─────────┼──────────┼────────┤
│       1 │        5 │      1 │
│       2 │        4 │      0 │
│       3 │        5 │      2 │
│       4 │        4 │      0 │
│       5 │        3 │      1 │
│       6 │        3 │      0 │
└─────────┴──────────┴────────┘
```

Every row stays in its pile. Only the `SUM` is picky.

## The order SQL works in

You write `SELECT` first, but it is not the first step. A query gives the same result as if these steps ran in this order:

1. `FROM`: take the table.
2. `WHERE`: filter rows.
3. `GROUP BY`: make the groups.
4. `HAVING`: filter groups.
5. `SELECT`: compute the columns.
6. `ORDER BY`: sort.
7. `LIMIT`: cut.

This explains why `WHERE` cannot use `COUNT(*)`: the groups do not exist yet. The database may do the real work in another order, as long as the result is the same.

## Common mistakes

- Using `HAVING` for a plain row filter. It can work on a grouped column, but `WHERE` says what you mean.
- Filtering to cancelled bookings first, then asking for a cancel rate. Every row left is cancelled, so every rate becomes 100.
- Selecting a column that is neither grouped nor inside an aggregate.
- Calculating with a count that has the same name as its table. After `COUNT(*) AS listings ... FROM listings`, DuckDB reads the `listings` in `100.0 / listings` as a whole row of the table. It stops with `No function matches the given name and argument types`. Repeat the aggregate instead: `100.0 / COUNT(*)`.

Press `n` to move on.
