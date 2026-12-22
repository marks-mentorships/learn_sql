## Hint 1

`created_at` has a time. What time does `'2020-01-31'` mean when it is compared with a timestamp?

## Hint 2

Do not look for the last moment of the month. Take everything before the first day of the next month.

## Hint 3

```sql
WHERE created_at >= '2020-01-01' AND created_at < '2020-02-01';
```
