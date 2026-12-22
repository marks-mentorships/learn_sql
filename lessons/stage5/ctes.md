# CTEs: name each step

A query with subqueries inside subqueries is hard to read. A **CTE** (common table expression) lets you give each step a name.

## WITH

Write `WITH`, a name, `AS`, and a query in parentheses. Then write the main query. It uses the name like a table.

```sql
WITH per_city AS (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
)
SELECT COUNT(*) AS cities, MAX(listings) AS most_listings
FROM per_city;
```

```text
┌────────┬───────────────┐
│ cities │ most_listings │
│ int64  │     int64     │
├────────┼───────────────┤
│      6 │             5 │
└────────┴───────────────┘
```

- `per_city` has one row for each city that has listings.
- The last `SELECT` reads those rows and returns one row: how many cities, and the most listings in one city.

## Read top to bottom

You read a nested subquery from the inside out. You read a CTE from the top down, like a recipe. Both give the same result. The picture counts bookings per guest, then averages the counts.

![On the left, the step per_user with three of its 27 rows, then an arrow to a final result of one row. On the right, the same query written with nested parentheses and read from the inside out.](../../images/stage5/ctes/01_cte_steps.png)

## Aggregate twice

"How many listings does a city have on average?" needs two steps. First count per city. Then average the counts.

You cannot do both in one step. `AVG(COUNT(*))` fails with `aggregate function calls cannot be nested`.

With a subquery in `FROM`:

```sql
SELECT ROUND(AVG(listings), 2) AS avg_listings
FROM (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
) AS per_city;
```

```text
┌──────────────┐
│ avg_listings │
│    double    │
├──────────────┤
│          4.0 │
└──────────────┘
```

With a CTE:

```sql
WITH per_city AS (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
)
SELECT ROUND(AVG(listings), 2) AS avg_listings
FROM per_city;
```

```text
┌──────────────┐
│ avg_listings │
│    double    │
├──────────────┤
│          4.0 │
└──────────────┘
```

`4.0` is the average over the cities that have listings. A city with no listings has no row in `per_city`, so it does not count.

## Several steps

Separate CTEs with a comma. A later CTE can use an earlier one. Write `WITH` only once.

```sql
WITH per_city AS (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
),
big AS (
    SELECT city_id, listings
    FROM per_city
    WHERE listings >= 4
)
SELECT c.name, big.listings
FROM big
INNER JOIN cities AS c ON c.id = big.city_id
ORDER BY big.listings DESC, c.name;
```

```text
┌──────────────────┬──────────┐
│       name       │ listings │
│     varchar      │  int64   │
├──────────────────┼──────────┤
│ Da Nang          │        5 │
│ Hanoi            │        5 │
│ Ho Chi Minh City │        4 │
│ Hoi An           │        4 │
└──────────────────┴──────────┘
```

## Check each step

Before you write the next step, look at this one. Change the last query to `SELECT * FROM per_city`.

```sql
WITH per_city AS (
    SELECT city_id, COUNT(*) AS listings
    FROM listings
    GROUP BY city_id
)
SELECT *
FROM per_city
ORDER BY city_id;
```

```text
┌─────────┬──────────┐
│ city_id │ listings │
│  int32  │  int64   │
├─────────┼──────────┤
│       1 │        5 │
│       2 │        4 │
│       3 │        5 │
│       4 │        4 │
│       5 │        3 │
│       6 │        3 │
└─────────┴──────────┘
```

## It lives for one query

The name `per_city` is gone after the `;`. A second query that uses it fails with `Table with name per_city does not exist!`. Nothing is saved in the database.

Data teams use the same pattern in dbt models: a chain of CTEs, then one final `SELECT`.

## Common mistakes

- A comma after the last CTE. DuckDB accepts it, but many databases report an error. Leave it out.
- Writing `WITH` again for the second CTE. It is a syntax error. Use a comma.
- Using the CTE name in a later query. It exists only in its own query.

Press `n` to move on.
