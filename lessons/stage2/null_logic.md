# NULL means unknown

Some users never told us their home city. The database still needs something in that cell. This page shows what it holds and how it behaves in a query.

## NULL marks a missing value

**NULL** is the mark for a missing or unknown value. It is not zero. It is not an empty string (`''`). Both of those are real values that somebody can know.

## Three answers, not two

A comparison can give `true` or `false`. A comparison with NULL gives a third answer: **unknown**, which DuckDB shows as `NULL`. Even `NULL = NULL` is unknown. Two unknown cities may or may not be the same city.

```sql
SELECT name, home_city, home_city <> 'Hanoi' AS not_hanoi
FROM users
WHERE id IN (2, 5, 6)
ORDER BY id;
```

```text
┌──────────────┬──────────────────┬───────────┐
│     name     │    home_city     │ not_hanoi │
│   varchar    │     varchar      │  boolean  │
├──────────────┼──────────────────┼───────────┤
│ Ben Carter   │ NULL             │ NULL      │
│ Emma Wilson  │ Hanoi            │ false     │
│ Farid Hassan │ Ho Chi Minh City │ true      │
└──────────────┴──────────────────┴───────────┘
```

`<>` means "is not equal to". Emma lives in Hanoi, so the answer is `false`. Farid lives somewhere else, so it is `true`. Ben has no city, so the database cannot tell.

`WHERE` keeps a row only when the condition is `true`. Rows with `false` are dropped, and rows with unknown are dropped too.

## The silent loss

There are 40 users. 8 of them live in Hanoi. You might expect `WHERE home_city <> 'Hanoi'` to return the other 32. It returns 24. The 8 users with no home city are gone, and there is no error or warning.

![40 users go through the filter home_city is not Hanoi and land in three groups: true 24 users, kept; false 8 users, dropped; unknown 8 users, also dropped.](../../images/stage2/null_logic/01_three_buckets.png)

## Test for NULL with IS NULL

Use `IS NULL` to find missing values, and `IS NOT NULL` to find filled ones.

```sql
SELECT name, home_city
FROM users
WHERE home_city IS NULL
ORDER BY id
LIMIT 3;
```

```text
┌──────────────┬───────────┐
│     name     │ home_city │
│   varchar    │  varchar  │
├──────────────┼───────────┤
│ Ben Carter   │ NULL      │
│ Grace Lee    │ NULL      │
│ Lena Fischer │ NULL      │
└──────────────┴───────────┘
```

`= NULL` does not work. `home_city = NULL` is unknown for every row, so it keeps no row.

`IS DISTINCT FROM` is a "not equal" that treats NULL as a value. It always answers `true` or `false`.

```sql
SELECT name, home_city,
       home_city <> 'Hanoi' AS not_equal,
       home_city IS DISTINCT FROM 'Hanoi' AS is_distinct
FROM users
WHERE id IN (2, 5, 6)
ORDER BY id;
```

```text
┌──────────────┬──────────────────┬───────────┬─────────────┐
│     name     │    home_city     │ not_equal │ is_distinct │
│   varchar    │     varchar      │  boolean  │   boolean   │
├──────────────┼──────────────────┼───────────┼─────────────┤
│ Ben Carter   │ NULL             │ NULL      │ true        │
│ Emma Wilson  │ Hanoi            │ false     │ false       │
│ Farid Hassan │ Ho Chi Minh City │ true      │ true        │
└──────────────┴──────────────────┴───────────┴─────────────┘
```

DuckDB, Postgres and Snowflake all have `IS DISTINCT FROM`. Some other databases do not.

## Fill the gap with COALESCE

`COALESCE(a, b, c)` returns the first of its values that is not NULL. You can give it any number of values. A fixed text at the end is a fallback that is never NULL.

The `||` operator joins two texts. If one side is NULL, the whole result is NULL.

```sql
SELECT name,
       COALESCE(home_city, 'unknown') AS city,
       'Lives in ' || home_city AS sentence
FROM users
WHERE id IN (2, 5, 6)
ORDER BY id;
```

```text
┌──────────────┬──────────────────┬───────────────────────────┐
│     name     │       city       │         sentence          │
│   varchar    │     varchar      │          varchar          │
├──────────────┼──────────────────┼───────────────────────────┤
│ Ben Carter   │ unknown          │ NULL                      │
│ Emma Wilson  │ Hanoi            │ Lives in Hanoi            │
│ Farid Hassan │ Ho Chi Minh City │ Lives in Ho Chi Minh City │
└──────────────┴──────────────────┴───────────────────────────┘
```

COALESCE changes only what the query returns. The table still holds NULL.

## Where NULL sorts

DuckDB puts NULLs last, whether you sort up or down.

```sql
SELECT name, home_city
FROM users
WHERE id IN (2, 5, 6)
ORDER BY home_city DESC;
```

```text
┌──────────────┬──────────────────┐
│     name     │    home_city     │
│   varchar    │     varchar      │
├──────────────┼──────────────────┤
│ Farid Hassan │ Ho Chi Minh City │
│ Emma Wilson  │ Hanoi            │
│ Ben Carter   │ NULL             │
└──────────────┴──────────────────┘
```

Postgres and Snowflake put NULLs first when you sort with `DESC`. When the position of NULLs matters, write it out: `ORDER BY home_city DESC NULLS LAST`.

## Common mistakes

- **Writing `= NULL`.** `WHERE email = NULL` runs without an error and returns nothing. Write `WHERE email IS NULL`.
- **Forgetting the NULL rows after `<>`.** Ask yourself whether rows with a missing value belong in the answer.
- **Filling a missing number with 0 before an average.** A 0 counts as a real value and pulls the average down.

Press `n` to move on.
