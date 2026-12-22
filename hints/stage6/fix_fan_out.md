## Hint 1

A booking with a deposit and a balance has two paid rows, so the join repeats it. Which table must have one row per booking before you join?

## Hint 2

Write a CTE that sums the paid payments per `booking_id`. Join that CTE to `bookings` in place of `payments`.

## Hint 3

```sql
WITH paid_per_booking AS (
    SELECT booking_id, SUM(amount) AS paid
    FROM payments
    WHERE status = 'paid'
    GROUP BY booking_id
)
```

Then `LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id` and select `COALESCE(SUM(p.paid), 0) AS paid_amount`.
