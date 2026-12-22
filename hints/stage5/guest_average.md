## Hint 1

Write the first step alone and run it: one row per `user_id` with a count.

## Hint 2

Wrap it: `WITH per_user AS ( ... )`. Then select from `per_user` as if it were a table. Now one row is one guest.

## Hint 3

```sql
WITH per_user AS (
    SELECT user_id, COUNT(*) AS bookings
    FROM bookings
    GROUP BY user_id
)
SELECT COUNT(*) AS guests,
       ROUND(AVG(bookings), 2) AS avg_bookings,
       MAX(bookings) AS max_bookings
FROM per_user;
```
