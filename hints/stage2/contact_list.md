## Hint 1

You need the first value that is not NULL, trying the email first.

## Hint 2

`COALESCE` takes any number of values and returns the first one that is not NULL. The last value can be a fixed text.

## Hint 3

```sql
SELECT name, COALESCE(email, phone, 'no contact') AS contact
FROM users;
```
