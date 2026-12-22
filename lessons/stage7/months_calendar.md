# Months and missing days

Linh wants a chart of bookings per month, and then one per day. This page shows how to group by month, and how to show the days on which nothing happened.

## Cut a moment down to its month

`date_trunc('month', created_at)` moves every moment to the first day of its month. `2020-01-31 14:29:00` becomes `2020-01-01`. The year stays, so January 2020 and January 2021 do not mix.

In DuckDB, `date_trunc` returns a TIMESTAMP, even when you give it a DATE. Other databases differ here. Cast the result, so you get a plain date:

```sql
SELECT CAST(date_trunc('month', created_at) AS DATE) AS month
FROM bookings
WHERE id = 84;
```

```text
┌────────────┐
│   month    │
│    date    │
├────────────┤
│ 2020-01-01 │
└────────────┘
```

## Parts of a date

Sometimes you want one part only. `extract` gives a number, such as the year. `dayname` gives the name of the weekday.

```sql
SELECT created_at, extract(year FROM created_at) AS year, dayname(created_at) AS weekday
FROM bookings
WHERE id = 84;
```

```text
┌─────────────────────┬───────┬─────────┐
│     created_at      │ year  │ weekday │
│      timestamp      │ int64 │ varchar │
├─────────────────────┼───────┼─────────┤
│ 2020-01-31 14:29:00 │  2020 │ Friday  │
└─────────────────────┴───────┴─────────┘
```

`extract` also works in Postgres and Snowflake. `dayname` does not exist in Postgres, and Snowflake returns the short form, such as `Fri`.

## GROUP BY shows only what exists

`GROUP BY` makes groups from the rows it gets. A day without bookings has no row, so it gets no group. It does not show as 0. It is simply not there.

```sql
SELECT CAST(created_at AS DATE) AS day, COUNT(*) AS new_bookings
FROM bookings
WHERE created_at >= '2020-01-01' AND created_at < '2020-01-06'
GROUP BY 1
ORDER BY 1;
```

```text
┌────────────┬──────────────┐
│    day     │ new_bookings │
│    date    │    int64     │
├────────────┼──────────────┤
│ 2020-01-01 │            2 │
│ 2020-01-03 │            2 │
│ 2020-01-04 │            2 │
│ 2020-01-05 │            1 │
└────────────┴──────────────┘
```

In `GROUP BY 1` and `ORDER BY 1`, the `1` means the first selected column, here `day`.

January 2 is missing. A chart made from this result jumps over it.

![Five January days as bars: without a calendar January 2 is missing and the bars close up, with a calendar it shows as 0](../../images/stage7/months_calendar/01_missing_day.png)

## Make a calendar

A **calendar** here is a table with one row for every day. `generate_series` builds one:

```sql
SELECT *
FROM generate_series(DATE '2020-01-01', DATE '2020-01-03', INTERVAL 1 DAY) AS t(day);
```

```text
┌─────────────────────┐
│         day         │
│      timestamp      │
├─────────────────────┤
│ 2020-01-01 00:00:00 │
│ 2020-01-02 00:00:00 │
│ 2020-01-03 00:00:00 │
└─────────────────────┘
```

The arguments are the first day, the last day and the step. The last day is included. `AS t(day)` names the table `t` and its column `day`. The values are timestamps at midnight.

Postgres has `generate_series` too. Snowflake and BigQuery build calendars in other ways.

## Worked example

Start from the calendar. Then `LEFT JOIN` the bookings to it, so that every day stays.

```sql
SELECT CAST(t.day AS DATE) AS day, COUNT(b.id) AS new_bookings
FROM generate_series(DATE '2020-01-01', DATE '2020-01-05', INTERVAL 1 DAY) AS t(day)
LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
GROUP BY t.day
ORDER BY t.day;
```

```text
┌────────────┬──────────────┐
│    day     │ new_bookings │
│    date    │    int64     │
├────────────┼──────────────┤
│ 2020-01-01 │            2 │
│ 2020-01-02 │            0 │
│ 2020-01-03 │            2 │
│ 2020-01-04 │            2 │
│ 2020-01-05 │            1 │
└────────────┴──────────────┘
```

- `CAST(b.created_at AS DATE) = t.day` compares a day with a day. Without the cast, only a booking made exactly at midnight would match.
- `COUNT(b.id)` counts bookings. On January 2 there is no booking, `b.id` is NULL, and NULL is not counted.

## Common mistakes

- Grouping by the month number alone, as in `month(created_at)`. Postgres has no `month` function; there you write `extract(month FROM created_at)`. The year is lost either way. In our data December 2019 then sorts after May 2020, and with two years of data their Januaries would be added together.
- Using `COUNT(*)` after the calendar join. The empty day still has one row, so it shows 1.

Press `n` to move on.
