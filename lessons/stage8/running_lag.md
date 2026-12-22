# Running totals and LAG

## A running total

A **running total** is the sum of everything up to and including the current row. `SUM(x) OVER (ORDER BY day)` does this. The `ORDER BY` inside `OVER` is what makes the total run.

This query counts new users per month, then adds them up over time.

```sql
WITH monthly AS (
    SELECT CAST(date_trunc('month', signed_up_on) AS DATE) AS month, COUNT(*) AS signups
    FROM users
    GROUP BY 1
)
SELECT month, signups,
       SUM(signups) OVER (ORDER BY month) AS total_so_far,
       LAG(signups) OVER (ORDER BY month) AS previous
FROM monthly
ORDER BY month;
```

```text
┌────────────┬─────────┬──────────────┬──────────┐
│   month    │ signups │ total_so_far │ previous │
│    date    │  int64  │    int128    │  int64   │
├────────────┼─────────┼──────────────┼──────────┤
│ 2019-10-01 │      22 │           22 │     NULL │
│ 2019-11-01 │      18 │           40 │       22 │
└────────────┴─────────┴──────────────┴──────────┘
```

## Equal rows count together

Rows with the same `ORDER BY` value get the same total. Look at the two Hoi An listings at 38 dollars in `same_total`.

The column `row_by_row` adds `ROWS UNBOUNDED PRECEDING`, which means "every row from the first one to this one". It also orders by `id`, so the two tied rows have a fixed order.

```sql
SELECT title, price_per_night,
       SUM(price_per_night) OVER (ORDER BY price_per_night DESC) AS same_total,
       SUM(price_per_night) OVER (ORDER BY price_per_night DESC, id
                                  ROWS UNBOUNDED PRECEDING) AS row_by_row
FROM listings
WHERE city_id = 4
ORDER BY price_per_night DESC, id;
```

```text
┌─────────────────────┬─────────────────┬───────────────┬───────────────┐
│        title        │ price_per_night │  same_total   │  row_by_row   │
│       varchar       │  decimal(10,2)  │ decimal(38,2) │ decimal(38,2) │
├─────────────────────┼─────────────────┼───────────────┼───────────────┤
│ Lantern House       │           55.00 │         55.00 │         55.00 │
│ Rice Field Homestay │           38.00 │        131.00 │         93.00 │
│ Tailor Street Room  │           38.00 │        131.00 │        131.00 │
│ An Bang Tent        │           12.00 │        143.00 │        143.00 │
└─────────────────────┴─────────────────┴───────────────┴───────────────┘
```

When you want one total per day, first reduce the table to one row per day. Then there are no ties.

## LAG and LEAD

**`LAG(x)`** reads the value of `x` from the row before. **`LEAD(x)`** reads it from the row after. `OVER (ORDER BY month)` says what "before" means.

The first row has no row before it, so `LAG` gives `NULL`. You can see this in the `previous` column of the first result. The picture shows the same idea with bookings per month.

![Six months of booking counts, each with an arrow down to the previous column of the next month, and NULL highlighted in the first row](../../images/stage8/running_lag/01_lag.png)

## Growth

The change in percent is `100.0 * (now - previous) / previous`. Divide by the old value, not the new one.

## Two steps

First group to one row per month in a CTE. Then apply the window to that result. To use `previous` in a calculation, give it a name in a second CTE.

```sql
WITH monthly AS (
    SELECT CAST(date_trunc('month', signed_up_on) AS DATE) AS month, COUNT(*) AS signups
    FROM users
    GROUP BY 1
),
with_previous AS (
    SELECT month, signups, LAG(signups) OVER (ORDER BY month) AS previous
    FROM monthly
)
SELECT month, signups, previous,
       ROUND(100.0 * (signups - previous) / previous, 1) AS change_pct
FROM with_previous
ORDER BY month;
```

```text
┌────────────┬─────────┬──────────┬────────────┐
│   month    │ signups │ previous │ change_pct │
│    date    │  int64  │  int64   │   double   │
├────────────┼─────────┼──────────┼────────────┤
│ 2019-10-01 │      22 │     NULL │       NULL │
│ 2019-11-01 │      18 │       22 │      -18.2 │
└────────────┴─────────┴──────────┴────────────┘
```

## Common mistakes

- Leaving `ORDER BY` out of `OVER`. `SUM(signups) OVER ()` puts the grand total, 40, on every row.
- Mixing up the two `ORDER BY`s. The one at the end sorts the output. The one inside `OVER` sets the order of the calculation. You usually need both.

Press `n` to move on.
