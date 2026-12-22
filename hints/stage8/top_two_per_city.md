## Hint 1

`LIMIT 2` gives two rows in total. You need two per city, so number the rows inside each city first.

## Hint 2

Number them in a CTE with `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`. Add `id` as the tie-breaker. Filter outside the CTE.

## Hint 3

```sql
WITH ranked AS (
    SELECT city_id, title, price_per_night,
           ROW_NUMBER() OVER (PARTITION BY city_id ORDER BY price_per_night DESC, id) AS position
    FROM listings
)
SELECT city_id, title, price_per_night, position
FROM ranked
WHERE position <= 2;
```
