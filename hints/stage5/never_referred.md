## Hint 1

Run the inner query alone: `SELECT referred_by FROM users`. What else is in the list besides ids?

## Hint 2

One `NULL` in the list makes `NOT IN` unknown for every user. Remove the NULLs inside the subquery, or use `NOT EXISTS`.

## Hint 3

```sql
WHERE id NOT IN (SELECT referred_by FROM users WHERE referred_by IS NOT NULL);
```
