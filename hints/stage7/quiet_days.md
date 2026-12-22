## Hint 1

Start from the calendar, not from `bookings`. Every day must exist before you count.

## Hint 2

`LEFT JOIN bookings` on the date of `created_at`. Count `b.id` so an empty day gives 0.

## Hint 3

```sql
FROM generate_series(DATE '2020-01-01', DATE '2020-01-31', INTERVAL 1 DAY) AS t(day)
LEFT JOIN bookings AS b ON CAST(b.created_at AS DATE) = t.day
GROUP BY t.day
ORDER BY t.day;
```

Select `CAST(t.day AS DATE) AS day` and `COUNT(b.id) AS bookings`.
