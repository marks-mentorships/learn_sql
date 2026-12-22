## Hint 1

The tables are listed with commas, and the join conditions sit in `WHERE`. Three tables need two join conditions. Count them.

## Hint 2

Nothing connects `cities` to `listings`. Write the joins with `JOIN ... ON`, so a forgotten condition cannot hide.

## Hint 3

```sql
FROM bookings AS b
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
```
