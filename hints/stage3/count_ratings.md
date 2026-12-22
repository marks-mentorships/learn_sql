## Hint 1

Each column needs a different aggregate. No `GROUP BY`: the whole table becomes one row.

## Hint 2

`COUNT(*)` counts rows, `COUNT(column)` skips NULL, `COUNT(DISTINCT column)` counts each value once. The result has a column called guests, but do not use the table's `guests` column: that is the size of the group.

## Hint 3

```sql
SELECT COUNT(*) AS bookings,
       COUNT(rating) AS rated,
       COUNT(DISTINCT user_id) AS guests,
       ROUND(AVG(rating), 2) AS avg_rating
FROM bookings;
```
