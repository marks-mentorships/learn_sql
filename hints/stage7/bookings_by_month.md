## Hint 1

The data starts in December 2019 and ends in May 2020, so a month number alone sorts December last.

## Hint 2

`date_trunc('month', created_at)` gives the first day of the month. Group by that same expression, or write `GROUP BY 1` for the first selected column.

## Hint 3

```sql
SELECT CAST(date_trunc('month', created_at) AS DATE) AS month, COUNT(*) AS bookings
FROM bookings
GROUP BY 1
ORDER BY 1;
```
