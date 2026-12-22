## Hint 1

Number each user's bookings from newest to oldest. Which number do you keep?

## Hint 2

`PARTITION BY user_id ORDER BY created_at DESC, id DESC`. The second part settles the double click.

## Hint 3

```sql
ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
```

Put it in a CTE and keep `n = 1`. In DuckDB you can also write `QUALIFY ROW_NUMBER() OVER (...) = 1`.
