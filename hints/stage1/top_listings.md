## Hint 1

Sort first, then cut. The highest price must be on top.

## Hint 2

`ORDER BY` takes several columns. The second one is used only when the first is equal. `DESC` applies to the one column it follows.

## Hint 3

```sql
ORDER BY price_per_night DESC, id
LIMIT 5;
```
