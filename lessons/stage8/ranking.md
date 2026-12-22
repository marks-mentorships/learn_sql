# ROW_NUMBER, RANK and top N per group

## Number the rows in each group

`ROW_NUMBER()` gives each row a number: 1, 2, 3 and so on. Inside `OVER`, `ORDER BY` says which row is number 1. `PARTITION BY` starts again at 1 in each group.

So `ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC, id)` numbers the listings of each city from the most expensive down.

## Ties

Hoi An (city 4) has two listings at 38 dollars. Three functions treat this **tie** in three ways.

- `ROW_NUMBER` gives 1, 2, 3, 4. Tied rows still get different numbers.
- `RANK` gives 1, 2, 2, 4. Tied rows share a number, then one number is skipped.
- `DENSE_RANK` gives 1, 2, 2, 3. Tied rows share a number and nothing is skipped.

![The four Hoi An listings with their ROW_NUMBER, RANK and DENSE_RANK values, the two tied prices highlighted](../../images/stage8/ranking/01_ties.png)

```sql
SELECT title, price_per_night,
       ROW_NUMBER() OVER (ORDER BY price_per_night DESC, id) AS row_number,
       RANK() OVER (ORDER BY price_per_night DESC) AS rank,
       DENSE_RANK() OVER (ORDER BY price_per_night DESC) AS dense_rank
FROM listings
WHERE city_id = 4
ORDER BY row_number;
```

```text
┌─────────────────────┬─────────────────┬────────────┬───────┬────────────┐
│        title        │ price_per_night │ row_number │ rank  │ dense_rank │
│       varchar       │  decimal(10,2)  │   int64    │ int64 │   int64    │
├─────────────────────┼─────────────────┼────────────┼───────┼────────────┤
│ Lantern House       │           55.00 │          1 │     1 │          1 │
│ Rice Field Homestay │           38.00 │          2 │     2 │          2 │
│ Tailor Street Room  │           38.00 │          3 │     2 │          2 │
│ An Bang Tent        │           12.00 │          4 │     4 │          3 │
└─────────────────────┴─────────────────┴────────────┴───────┴────────────┘
```

With `ROW_NUMBER`, add a **tie-breaker**: a second sort column that is different on every row, such as `id`. Without it, which of the two tied rows gets number 2 is not guaranteed.

## Filter in a second step

You cannot filter on a window function in `WHERE`. Number the rows in a CTE, then filter outside it. This finds the cheapest listing of each city.

```sql
WITH numbered AS (
    SELECT city_id, title, price_per_night,
           ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night, id) AS n
    FROM listings
)
SELECT city_id, title, price_per_night
FROM numbered
WHERE n = 1
ORDER BY city_id;
```

```text
┌─────────┬────────────────────┬─────────────────┐
│ city_id │       title        │ price_per_night │
│  int32  │      varchar       │  decimal(10,2)  │
├─────────┼────────────────────┼─────────────────┤
│       1 │ Tiny Lakehouse     │           24.00 │
│       2 │ Backpacker Room    │           18.00 │
│       3 │ Surf Shack         │           26.00 │
│       4 │ An Bang Tent       │           12.00 │
│       5 │ Citadel Guesthouse │           33.00 │
│       6 │ Flower Garden Room │           31.00 │
└─────────┴────────────────────┴─────────────────┘
```

To keep the top 3, write `WHERE n <= 3`.

## QUALIFY does it in one step

**`QUALIFY`** filters on a window function, as `HAVING` filters on an aggregate. It works in DuckDB, Snowflake and BigQuery. It does not work in Postgres, where you use the CTE.

```sql
SELECT city_id, title, price_per_night
FROM listings
QUALIFY ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night, id) = 1
ORDER BY city_id;
```

```text
┌─────────┬────────────────────┬─────────────────┐
│ city_id │       title        │ price_per_night │
│  int32  │      varchar       │  decimal(10,2)  │
├─────────┼────────────────────┼─────────────────┤
│       1 │ Tiny Lakehouse     │           24.00 │
│       2 │ Backpacker Room    │           18.00 │
│       3 │ Surf Shack         │           26.00 │
│       4 │ An Bang Tent       │           12.00 │
│       5 │ Citadel Guesthouse │           33.00 │
│       6 │ Flower Garden Room │           31.00 │
└─────────┴────────────────────┴─────────────────┘
```

## The latest row per key

A table often has several rows for one thing. A booking can have two payment rows. To keep the newest one, order by time, newest first, and keep number 1.

```sql
SELECT booking_id, id AS payment_id, amount, status, created_at
FROM payments
WHERE booking_id IN (1, 2, 3, 44)
QUALIFY ROW_NUMBER() OVER (PARTITION BY booking_id ORDER BY created_at DESC, id DESC) = 1
ORDER BY booking_id;
```

```text
┌────────────┬────────────┬───────────────┬─────────┬─────────────────────┐
│ booking_id │ payment_id │    amount     │ status  │     created_at      │
│   int32    │   int32    │ decimal(10,2) │ varchar │      timestamp      │
├────────────┼────────────┼───────────────┼─────────┼─────────────────────┤
│          1 │          2 │         26.00 │ paid    │ 2019-12-01 11:07:00 │
│          2 │          8 │         91.00 │ pending │ 2019-12-04 17:46:00 │
│          3 │          4 │        155.00 │ paid    │ 2019-12-03 15:37:00 │
│         44 │         60 │         98.00 │ paid    │ 2020-01-05 21:15:00 │
└────────────┴────────────┴───────────────┴─────────┴─────────────────────┘
```

The `id DESC` is the tie-breaker for two rows created in the same second. dbt projects use this pattern all the time to remove duplicate rows.

## Common mistakes

- Putting the window function in `WHERE`. DuckDB stops with an error:

```sql
SELECT title
FROM listings
WHERE ROW_NUMBER() OVER (ORDER BY id) = 1;
```

```text
Binder Error: WHERE clause cannot contain window functions!

LINE 3: WHERE ROW_NUMBER() OVER (ORDER BY id) = 1;
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```

- Leaving out the tie-breaker. The query runs, but which tied row you get is not guaranteed.

Press `n` to move on.
