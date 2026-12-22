## Hint 1

Both answers are one date minus another. For `lead_days`, one of the two is not a date yet.

## Hint 2

`CAST(created_at AS DATE)` removes the time. Repeat the nights calculation in `WHERE`.

## Hint 3

```sql
SELECT id,
       check_out - check_in AS nights,
       check_in - CAST(created_at AS DATE) AS lead_days
FROM bookings
WHERE status = 'completed'
  AND check_out - check_in >= 5;
```
