## Hint 1

You keep every active listing, so `GROUP BY` is the wrong tool. Add a column with `OVER`.

## Hint 2

`AVG(...) OVER (PARTITION BY city_id)` is the city's average. Put `ROUND` around the whole expression. `WHERE` runs first, so the inactive listings are already gone.

## Hint 3

```sql
ROUND(AVG(price_per_night) OVER (PARTITION BY city_id), 2) AS city_avg
```
