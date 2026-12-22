## Hint 1

Run `SELECT id, name, home_city FROM users WHERE home_city <> 'Hanoi';` and count the rows. 40 users, 8 in Hanoi. Who is missing?

## Hint 2

A NULL home city makes the comparison unknown, so the row is dropped. Add a second condition that keeps those rows.

## Hint 3

```sql
WHERE home_city <> 'Hanoi' OR home_city IS NULL;
```
