## Hint 1

One row per status means `GROUP BY status`.

## Hint 2

Select the status and `COUNT(*)`, then sort by the count, high to low. `ORDER BY` can use the alias.

## Hint 3

```sql
SELECT status, COUNT(*) AS bookings
FROM bookings
GROUP BY status
ORDER BY bookings DESC;
```
