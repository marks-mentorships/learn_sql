## Hint 1

Build it in steps and run each one: paid money per booking (Stage 6), one row per city with zeros (Stage 4), then the rank (Stage 8).

## Hint 2

First CTE: `payments` summed to one row per booking. Second CTE: `cities` with three `LEFT JOIN`s, the not-cancelled test in `ON`, `COUNT(b.id)` and `COALESCE(SUM(...), 0)`.

## Hint 3

```sql
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status <> 'cancelled'
LEFT JOIN paid_per_booking AS p ON p.booking_id = b.id
GROUP BY c.name
```

Then select from that CTE with `RANK() OVER (ORDER BY paid_revenue DESC) AS revenue_rank`.
