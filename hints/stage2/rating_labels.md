## Hint 1

There are four labels, so three `WHEN` branches and an `ELSE`. Which rows would land in `ELSE` by accident?

## Hint 2

Test the missing rating first, with `IS NULL`. Then go down from the highest rating.

## Hint 3

```sql
CASE WHEN rating IS NULL THEN 'no rating'
     WHEN rating >= 4 THEN 'happy'
     WHEN rating = 3 THEN 'neutral'
     ELSE 'unhappy'
END AS label
```
