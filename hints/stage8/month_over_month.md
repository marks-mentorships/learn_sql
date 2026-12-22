## Hint 1

You wrote the first step in Stage 7: bookings per month. Put it in a CTE.

## Hint 2

`LAG(bookings) OVER (ORDER BY month)` is the month before. Give it a name in a second CTE so you can use it in the percentage.

## Hint 3

```sql
with_previous AS (
    SELECT month, bookings, LAG(bookings) OVER (ORDER BY month) AS previous
    FROM monthly
)
SELECT month, bookings, previous,
       ROUND(100.0 * (bookings - previous) / previous, 1) AS change_pct
FROM with_previous
ORDER BY month;
```
