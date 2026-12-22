## Hint 1

You need only the `payments` table. One output row per booking means grouping by `booking_id`.

## Hint 2

Count the rows of each group and keep the groups with more than one. A filter on a count goes in `HAVING`.

## Hint 3

```sql
SELECT booking_id, COUNT(*) AS payment_rows
FROM payments
GROUP BY booking_id
HAVING COUNT(*) > 1;
```
