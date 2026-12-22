## Hint 1

Start from `payments`. Each payment has one booking, one listing and one city, so nothing repeats.

## Hint 2

Two sums with different conditions in one query: use `SUM(CASE WHEN ... THEN p.amount ELSE 0 END)` twice. Leave out failed and refunded payments.

## Hint 3

```sql
SUM(CASE WHEN p.status = 'paid' THEN p.amount ELSE 0 END) AS paid_revenue,
SUM(CASE WHEN p.status IN ('paid', 'pending') THEN p.amount ELSE 0 END) AS expected_revenue
```

The joins: payments to bookings, to listings, to cities. Then `GROUP BY c.name`.
