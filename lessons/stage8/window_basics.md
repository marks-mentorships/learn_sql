# OVER and PARTITION BY

## GROUP BY folds rows. A window function keeps them.

Linh wants to see each listing next to a number about its city. `GROUP BY city_id` cannot do that. It folds all the listings of a city into one row, so the titles are gone.

A **window function** calculates over a set of rows and writes the answer on each row. No row disappears. You make one by putting `OVER` after a function such as `AVG`, `MAX` or `COUNT`.

`AVG(price_per_night) OVER (PARTITION BY city_id)` writes the city's average next to every listing.

![GROUP BY turns four listings into two city rows, while OVER with PARTITION BY keeps all four rows and adds a city_avg column](../../images/stage8/window_basics/01_keep_rows.png)

## OVER () looks at the whole result

With nothing inside the brackets, the window is every row of the result. Each row gets the same number.

```sql
SELECT title, city_id, price_per_night,
       ROUND(AVG(price_per_night) OVER (), 2) AS all_avg
FROM listings
WHERE city_id IN (5, 6)
ORDER BY city_id, id;
```

```text
┌─────────────────────┬─────────┬─────────────────┬─────────┐
│        title        │ city_id │ price_per_night │ all_avg │
│       varchar       │  int32  │  decimal(10,2)  │ double  │
├─────────────────────┼─────────┼─────────────────┼─────────┤
│ Citadel Guesthouse  │       5 │           33.00 │   54.67 │
│ Perfume River House │       5 │           58.00 │   54.67 │
│ Garden Villa Hue    │       5 │           95.00 │   54.67 │
│ Quiet lake Cabin    │       6 │           47.00 │   54.67 │
│ Pine Hill Cottage   │       6 │           64.00 │   54.67 │
│ Flower Garden Room  │       6 │           31.00 │   54.67 │
└─────────────────────┴─────────┴─────────────────┴─────────┘
```

## PARTITION BY splits the rows into groups

**`PARTITION BY`** splits the rows into groups. The calculation starts again in each group. Here each listing gets the highest price of its own city.

```sql
SELECT title, city_id, price_per_night,
       MAX(price_per_night) OVER (PARTITION BY city_id) AS city_max
FROM listings
WHERE city_id IN (5, 6)
ORDER BY city_id, id;
```

```text
┌─────────────────────┬─────────┬─────────────────┬───────────────┐
│        title        │ city_id │ price_per_night │   city_max    │
│       varchar       │  int32  │  decimal(10,2)  │ decimal(10,2) │
├─────────────────────┼─────────┼─────────────────┼───────────────┤
│ Citadel Guesthouse  │       5 │           33.00 │         95.00 │
│ Perfume River House │       5 │           58.00 │         95.00 │
│ Garden Villa Hue    │       5 │           95.00 │         95.00 │
│ Quiet lake Cabin    │       6 │           47.00 │         64.00 │
│ Pine Hill Cottage   │       6 │           64.00 │         64.00 │
│ Flower Garden Room  │       6 │           31.00 │         64.00 │
└─────────────────────┴─────────┴─────────────────┴───────────────┘
```

- `MAX(price_per_night)` is the calculation.
- `OVER (...)` turns it into a window function.
- `PARTITION BY city_id` makes one group per city. City 5 has a highest price of 95, city 6 of 64.
- The `ORDER BY` at the end only sorts the output.

## When it runs

Window functions run after `WHERE`, `GROUP BY` and `HAVING`. This has two effects.

First, `WHERE` decides which rows the window sees. The next query keeps only listings above 40 dollars. The averages are the averages of those rows only.

```sql
SELECT title, city_id, price_per_night,
       ROUND(AVG(price_per_night) OVER (PARTITION BY city_id), 2) AS city_avg
FROM listings
WHERE city_id IN (5, 6) AND price_per_night > 40
ORDER BY city_id, id;
```

```text
┌─────────────────────┬─────────┬─────────────────┬──────────┐
│        title        │ city_id │ price_per_night │ city_avg │
│       varchar       │  int32  │  decimal(10,2)  │  double  │
├─────────────────────┼─────────┼─────────────────┼──────────┤
│ Perfume River House │       5 │           58.00 │     76.5 │
│ Garden Villa Hue    │       5 │           95.00 │     76.5 │
│ Quiet lake Cabin    │       6 │           47.00 │     55.5 │
│ Pine Hill Cottage   │       6 │           64.00 │     55.5 │
└─────────────────────┴─────────┴─────────────────┴──────────┘
```

Second, a window function cannot stand in `WHERE`. When `WHERE` runs, the window has not been calculated yet.

```sql
SELECT title
FROM listings
WHERE AVG(price_per_night) OVER () > 40;
```

```text
Binder Error: WHERE clause cannot contain window functions!

LINE 3: WHERE AVG(price_per_night) OVER () > 40;
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

## A share of the total

`GROUP BY` runs first, so a window can work on the grouped rows. `COUNT(*)` counts the bookings of one status. `SUM(COUNT(*)) OVER ()` adds up those counts over all the groups.

```sql
SELECT status,
       COUNT(*) AS bookings,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share_pct
FROM bookings
GROUP BY status
ORDER BY bookings DESC;
```

```text
┌───────────┬──────────┬───────────┐
│  status   │ bookings │ share_pct │
│  varchar  │  int64   │  double   │
├───────────┼──────────┼───────────┤
│ completed │      183 │      76.3 │
│ cancelled │       36 │      15.0 │
│ confirmed │       21 │       8.8 │
└───────────┴──────────┴───────────┘
```

## Common mistakes

- Expecting a window function to remove rows. It only adds a column.
- Filtering first and then wondering why the average changed. The window sees only what `WHERE` kept.

Press `n` to move on.
