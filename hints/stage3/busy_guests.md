## Hint 1

There are two filters. One is about a single booking (its status). The other is about a whole group (its count).

## Hint 2

The status goes in `WHERE`, before `GROUP BY`. The count goes in `HAVING`, after it.

## Hint 3

```sql
WHERE status = 'completed'
GROUP BY user_id
HAVING COUNT(*) >= 9;
```
