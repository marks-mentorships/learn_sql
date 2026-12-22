## Hint 1

The word can be at the start, in the middle or at the end of the title, and it can start with L or l.

## Hint 2

`%` stands for any characters, so put one on each side. To ignore case, compare the lower-case title: `lower(title)`.

## Hint 3

```sql
WHERE lower(title) LIKE '%lake%';
```

`WHERE title ILIKE '%lake%'` also works in DuckDB.
