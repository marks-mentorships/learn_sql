## Hint 1

Run the query with `EXPLAIN` in front and read the `Filters` line. It holds the text function.

## Hint 2

You wrote a safe month range in Stage 7. Which two dates enclose April 2020?

## Hint 3

```sql
WHERE created_at >= '2020-04-01' AND created_at < '2020-05-01';
```
