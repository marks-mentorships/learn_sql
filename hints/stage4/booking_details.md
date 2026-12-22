## Hint 1

Start from `bookings`. Each of the other three tables is reached through one foreign key.

## Hint 2

`bookings` points at `users` and `listings`. The city hangs off the listing, not the booking. Put `WHERE` after the last join.

## Hint 3

```sql
FROM bookings AS b
JOIN users AS u ON u.id = b.user_id
JOIN listings AS l ON l.id = b.listing_id
JOIN cities AS c ON c.id = l.city_id
WHERE b.status = 'confirmed';
```
