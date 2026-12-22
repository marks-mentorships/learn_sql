## Hint 1

There are three conditions: the city, the price and `is_active`. All three must be true for a row to stay.

## Hint 2

`is_active` is already true or false, so `AND is_active` is enough. For the two cities use `IN (...)`, or put the `OR` in parentheses.

## Hint 3

```sql
WHERE city_id IN (1, 2)
  AND price_per_night < 50
  AND is_active;
```
