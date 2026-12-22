## Hint 1

Start from `cities` and use `LEFT JOIN` twice. If you get 6 rows, something after the joins removes the empty cities.

## Hint 2

Put the status condition in the `ON` of the second join. Count `b.id`, not `*`.

## Hint 3

```sql
FROM cities AS c
LEFT JOIN listings AS l ON l.city_id = c.id
LEFT JOIN bookings AS b ON b.listing_id = l.id AND b.status = 'completed'
GROUP BY c.name;
```

Select `c.name AS city` and `COUNT(b.id) AS bookings`.
