# INNER JOIN: follow the keys

## Why join

`listings` does not store the name of a city. It stores `city_id`, a number. The name is in `cities`, in the row with that `id`.

A column that holds the `id` of a row in another table is a **foreign key**. The `id` it points at is the **primary key**. A **join** puts the two rows side by side.

![Two listings and three cities. Each city_id points at the city with the same id, and the joined rows are below. Sa Pa has no listing here, so it is not in the result.](../../images/stage4/inner_join/01_follow_key.png)

## The syntax

```sql
SELECT l.title, c.name AS city
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id
WHERE l.price_per_night > 90
ORDER BY l.id;
```

```text
┌─────────────────────┬─────────┐
│        title        │  city   │
│       varchar       │ varchar │
├─────────────────────┼─────────┤
│ My Khe Villa        │ Da Nang │
│ Garden Villa Hue    │ Hue     │
│ Han River Penthouse │ Da Nang │
└─────────────────────┴─────────┘
```

- `FROM listings AS l` starts with the listings and gives the table the short name `l`. This is a **table alias**.
- `JOIN cities AS c` adds the cities.
- `ON c.id = l.city_id` says which rows belong together. This is the **join condition**.
- `l.title` and `c.name` say which table each column comes from.

Once a table has an alias, use the alias. `listings.title` is an error after `listings AS l`.

## INNER keeps only matches

`JOIN` alone means `INNER JOIN`. An **inner join** keeps a row only when it has a match on both sides. A city with no listing does not appear. A row with an empty foreign key matches nothing, so it is dropped too.

## Several joins

Each `JOIN` adds one table to the result so far. Booking 44 knows its user and its listing only by number:

```sql
SELECT b.id, u.name AS guest, l.title
FROM bookings AS b
JOIN users AS u ON u.id = b.user_id
JOIN listings AS l ON l.id = b.listing_id
WHERE b.id = 44;
```

```text
┌───────┬─────────────┬───────────────┐
│  id   │    guest    │     title     │
│ int32 │   varchar   │    varchar    │
├───────┼─────────────┼───────────────┤
│    44 │ Emma Wilson │ Lakeside Room │
└───────┴─────────────┴───────────────┘
```

Each `JOIN` has its own `ON`. `WHERE` comes after the last join.

## Say which name

`users` and `cities` both have a column called `name`. If you write only `name`, DuckDB cannot know which one you mean:

```sql
SELECT name
FROM listings AS l
JOIN users AS u ON u.id = l.host_id
JOIN cities AS c ON c.id = l.city_id;
```

```text
Binder Error: Ambiguous reference to column name "name" (use: 'u."name"' or 'c."name"')

LINE 1: SELECT name
               ^^^^
```

Write the alias, and rename the columns so the reader can tell them apart: `u.name AS host`, `c.name AS city`.

## A table can join itself

`users.referred_by` holds the `id` of another user. Use `users` twice, with two aliases: `u` for the new user and `r` for the person who referred them.

```sql
SELECT u.name AS guest, r.name AS referred_by
FROM users AS u
JOIN users AS r ON r.id = u.referred_by
ORDER BY u.id
LIMIT 4;
```

```text
┌──────────────┬──────────────┐
│    guest     │ referred_by  │
│   varchar    │   varchar    │
├──────────────┼──────────────┤
│ Grace Lee    │ Emma Wilson  │
│ Jack Brown   │ Farid Hassan │
│ Lena Fischer │ Ben Carter   │
│ Minh Do      │ Alice Tran   │
└──────────────┴──────────────┘
```

Without `LIMIT`, this query returns 17 rows, not 40. The other 23 users have no `referred_by`, so the inner join drops them.

## Common mistakes

**Joining the wrong columns.** `ON c.id = l.id` compares a city id with a listing id. It runs without an error:

```sql
SELECT l.id, l.title, l.city_id, c.name AS city
FROM listings AS l
JOIN cities AS c ON c.id = l.id
ORDER BY l.id
LIMIT 3;
```

```text
┌───────┬────────────────────────┬─────────┬──────────────────┐
│  id   │         title          │ city_id │       city       │
│ int32 │        varchar         │  int32  │     varchar      │
├───────┼────────────────────────┼─────────┼──────────────────┤
│     1 │ Old Quarter Loft       │       1 │ Hanoi            │
│     2 │ Lakeside Room          │       1 │ Ho Chi Minh City │
│     3 │ West Lake Family House │       1 │ Da Nang          │
└───────┴────────────────────────┴─────────┴──────────────────┘
```

All three listings are in city 1, Hanoi. Only the first row is right, and only by luck. Without `LIMIT` there are 8 rows instead of 24, because there are only 8 city ids. Join the foreign key to the `id` it points at.

**A bare column name that two tables have.** DuckDB stops with the `Ambiguous reference` error above. Add the alias.

Press `n` to move on.
