## Hint 1

An inner join shows only listings with bookings. You want the opposite, so keep every listing and look for the ones without a match.

## Hint 2

`LEFT JOIN bookings`, then keep the rows where the booking's `id` is NULL.

## Hint 3

```sql
FROM listings AS l
LEFT JOIN bookings AS b ON b.listing_id = l.id
WHERE b.id IS NULL;
```
