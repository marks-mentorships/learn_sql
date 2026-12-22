# Dates, timestamps and safe ranges

Linh asks: "How many bookings did we get in January?" The answer depends on where January ends. This page shows how to filter a period without losing its last day, and how to measure the time between two dates.

## DATE and TIMESTAMP

A **DATE** is a day, such as `2020-02-28`. A **TIMESTAMP** is a day and a time, such as `2020-01-31 14:29:00`.

In `bookings`, `check_in` and `check_out` are DATE columns. `created_at`, the moment the booking was made, is a TIMESTAMP.

## The lost day

When you compare a timestamp with `'2020-01-31'`, the database reads the text as `2020-01-31 00:00:00`. That is midnight at the start of January 31, not the end of it.

So `created_at BETWEEN '2020-01-01' AND '2020-01-31'` stops as January 31 begins. A booking made that afternoon is lost. The query runs without an error. It just returns too few rows: 45 instead of 47.

![A timeline: the BETWEEN range ends at the start of January 31, so bookings 84 and 85 fall outside it, while the range before February 1 holds them](../../images/stage7/date_ranges/01_lost_day.png)

## The safe range

Start at the first moment you want. Stop before the first moment you do not want.

```sql
WHERE created_at >= '2020-01-01' AND created_at < '2020-02-01'
```

This is called a **half-open range**: the start is included, the end is not. It works for dates and for timestamps. You never need to know how many days the month has.

Always write dates as `YYYY-MM-DD`. When you compute with a written date, say what it is: `DATE '2020-01-31'`.

## The time between two dates

A DATE minus a DATE is a number of days: `check_out - check_in` is the number of nights.

A TIMESTAMP minus a TIMESTAMP is an **interval**, a length of time such as `1 day 03:00:00`. To count whole days from a timestamp, turn it into a date first. `CAST(created_at AS DATE)` removes the time. `created_at::DATE` is a short form of the same thing. It works in DuckDB, Postgres and Snowflake, but not in every database.

Postgres and Snowflake also give days when you subtract two dates. You will often see a function instead: `DATEDIFF('day', a, b)` in Snowflake, `date_diff('day', a, b)` in DuckDB. Both count from `a` to `b`.

## Worked example

The bookings made on January 31, with their length in nights:

```sql
SELECT id, created_at, check_in, check_out, check_out - check_in AS nights
FROM bookings
WHERE created_at >= '2020-01-31' AND created_at < '2020-02-01'
ORDER BY id;
```

```text
┌───────┬─────────────────────┬────────────┬────────────┬────────┐
│  id   │     created_at      │  check_in  │ check_out  │ nights │
│ int32 │      timestamp      │    date    │    date    │ int64  │
├───────┼─────────────────────┼────────────┼────────────┼────────┤
│    84 │ 2020-01-31 14:29:00 │ 2020-02-28 │ 2020-03-02 │      3 │
│    85 │ 2020-01-31 14:45:00 │ 2020-02-07 │ 2020-02-13 │      6 │
└───────┴─────────────────────┴────────────┴────────────┴────────┘
```

- The `WHERE` line is a half-open range that holds one day.
- `check_out - check_in` is a subtraction of two dates, so `nights` is a whole number.

## Common mistakes

- Using `BETWEEN` on a timestamp column. The last day is cut off at its first moment.
- Ending the `BETWEEN` at `'2020-02-01'`. It also takes a booking made at exactly midnight on February 1. Our data has none, so the result looks right today and can be wrong tomorrow.
- Filtering January with `strftime(created_at, '%m') = '01'`. It matches January of every year. Our data has only one January, so you would not notice until the next one arrives. `strftime` is also not available in Postgres or Snowflake.
- Subtracting a timestamp from a date, as in `check_in - created_at`. For booking 84 the result is `27 days 09:31:00`, not 28 days. Cast `created_at` to a date first.

Press `n` to move on.
