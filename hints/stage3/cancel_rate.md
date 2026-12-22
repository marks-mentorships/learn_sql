## Hint 1

Do not filter with `WHERE`: you need the other bookings for the total. Count the cancelled ones inside each group.

## Hint 2

`SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)` adds 1 for each cancelled booking. Divide it by `COUNT(*)` and multiply by 100.

## Hint 3

```sql
ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancel_pct
```

`100.0` also keeps the decimals in databases where dividing whole numbers cuts them off.
