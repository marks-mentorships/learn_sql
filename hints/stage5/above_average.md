## Hint 1

First write a query that returns only the average price. It gives one number.

## Hint 2

Put that query in parentheses on the right side of `>` in the `WHERE` of a second query.

## Hint 3

```sql
WHERE price_per_night > (SELECT AVG(price_per_night) FROM listings);
```
