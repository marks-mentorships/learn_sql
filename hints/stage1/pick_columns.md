## Hint 1

You need three things after `SELECT`, separated by commas. The third is a calculation, not a column of the table.

## Hint 2

Multiply with `*`. Give the calculation its name with `AS`.

## Hint 3

```sql
SELECT title, price_per_night, price_per_night * 7 AS week_price
FROM listings;
```
