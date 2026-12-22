# Subqueries

Some questions need two steps. "Which listing has the highest price?" First find the highest price. Then find the listing with that price. You can write both steps in one query.

A **subquery** is a query in parentheses inside another query. The outer query uses its result as a single value, as a list of values, or as a table.

## One value

Run the inner query alone first.

```sql
SELECT MAX(price_per_night) FROM listings;
```

```text
┌──────────────────────┐
│ max(price_per_night) │
│    decimal(10,2)     │
├──────────────────────┤
│               210.00 │
└──────────────────────┘
```

Now put it in parentheses where you would type the number.

```sql
SELECT title, price_per_night
FROM listings
WHERE price_per_night = (SELECT MAX(price_per_night) FROM listings);
```

```text
┌─────────────────────┬─────────────────┐
│        title        │ price_per_night │
│       varchar       │  decimal(10,2)  │
├─────────────────────┼─────────────────┤
│ Han River Penthouse │          210.00 │
└─────────────────────┴─────────────────┘
```

- The part in parentheses gives `210.00`.
- The outer query keeps the rows with that price.
- When the data changes, the query still finds the highest price. A typed number would not.

A subquery used as one value must return one column and at most one row. More rows or more columns are an error.

## A list

With `IN`, the subquery can return many rows of one column. This one finds the listings in cities of the North region.

```sql
SELECT title, city_id
FROM listings
WHERE city_id IN (SELECT id FROM cities WHERE region = 'North')
ORDER BY title;
```

```text
┌────────────────────────┬─────────┐
│         title          │ city_id │
│        varchar         │  int32  │
├────────────────────────┼─────────┤
│ Lakeside Room          │       1 │
│ Old Quarter Loft       │       1 │
│ Tiny Lakehouse         │       1 │
│ Train Street Studio    │       1 │
│ West Lake Family House │       1 │
└────────────────────────┴─────────┘
```

## A table

A subquery in `FROM` works as a table. Give it a name with `AS`.

```sql
SELECT title, city_id
FROM (
    SELECT title, city_id
    FROM listings
    WHERE price_per_night > 100
) AS dear;
```

```text
┌─────────────────────┬─────────┐
│        title        │ city_id │
│       varchar       │  int32  │
├─────────────────────┼─────────┤
│ My Khe Villa        │       3 │
│ Han River Penthouse │       3 │
└─────────────────────┴─────────┘
```

## The NOT IN trap

`NOT IN` keeps the values that are not in the list. These cities have no listings:

```sql
SELECT name
FROM cities
WHERE id NOT IN (SELECT city_id FROM listings)
ORDER BY name;
```

```text
┌───────────┐
│   name    │
│  varchar  │
├───────────┤
│ Hai Phong │
│ Sa Pa     │
└───────────┘
```

Now add one `NULL` to the list. `UNION ALL SELECT NULL` adds one extra row. It is here only to show the trap.

```sql
SELECT name
FROM cities
WHERE id NOT IN (SELECT city_id FROM listings UNION ALL SELECT NULL)
ORDER BY name;
```

```text
┌─────────┐
│  name   │
│ varchar │
└─────────┘
  0 rows
```

No rows, and no error. `NULL` means unknown. SQL cannot say that a city is different from an unknown value.

![2 NOT IN (1, NULL) split into two tests. 2 <> 1 is true. 2 <> NULL is unknown. True AND unknown is unknown, so WHERE drops the row.](../../images/stage5/subqueries/01_not_in_null.png)

```sql
SELECT 2 NOT IN (1, NULL) AS result;
```

```text
┌─────────┐
│ result  │
│ boolean │
├─────────┤
│ NULL    │
└─────────┘
```

The shell prints unknown as `NULL`. `WHERE` keeps a row only when the test is true.

If the column in the subquery can hold `NULL`, you have two repairs:

- Remove the NULLs inside the subquery with `WHERE ... IS NOT NULL`.
- Use `NOT EXISTS`.

## EXISTS

`EXISTS` asks one thing: does the subquery return at least one row? `NOT EXISTS` is true when it returns none. These listings have no booking:

```sql
SELECT l.title
FROM listings AS l
WHERE NOT EXISTS (SELECT 1 FROM bookings AS b WHERE b.listing_id = l.id)
ORDER BY l.title;
```

```text
┌─────────────────────┐
│        title        │
│       varchar       │
├─────────────────────┤
│ An Bang Tent        │
│ Garden Villa Hue    │
│ Han River Penthouse │
└─────────────────────┘
```

- The inner query mentions `l.id`, a column of the outer row. This is a **correlated** subquery. Read it as: for this listing, is there a booking?
- `SELECT 1` is a habit. `EXISTS` only looks for rows, not at their values.
- A `NULL` in `b.listing_id` matches no listing and does no harm. `NOT EXISTS` has no NULL trap.

## Common mistakes

- `WHERE price_per_night > AVG(price_per_night)` fails with `WHERE clause cannot contain aggregates!`. `WHERE` looks at one row at a time. Put the average in a subquery.
- Using `=` with a subquery that returns several rows. Use `IN`.
- Using `NOT IN` on a column that can be `NULL`.

Press `n` to move on.
