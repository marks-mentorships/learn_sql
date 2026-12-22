# COUNT, SUM and AVG

## Many rows into one value

So far every query gave you rows from a table. Linh now asks "how many?" and "how much?".

An **aggregate** is a function that turns many rows into one value. You will use five:

| Aggregate | Answers |
| --- | --- |
| `COUNT` | how many? |
| `SUM` | what is the total? |
| `AVG` | what is the average? |
| `MIN` | what is the smallest? |
| `MAX` | what is the largest? |

```sql
SELECT MIN(price_per_night) AS cheapest,
       MAX(price_per_night) AS dearest,
       SUM(max_guests) AS guest_places
FROM listings;
```

```text
┌───────────────┬───────────────┬──────────────┐
│   cheapest    │    dearest    │ guest_places │
│ decimal(10,2) │ decimal(10,2) │    int128    │
├───────────────┼───────────────┼──────────────┤
│         12.00 │        210.00 │           81 │
└───────────────┴───────────────┴──────────────┘
```

24 rows went in. One row came out.

## Three counts

`COUNT` has three forms. They answer three different questions.

| Form | Counts |
| --- | --- |
| `COUNT(*)` | rows |
| `COUNT(column)` | rows where the column is not NULL |
| `COUNT(DISTINCT column)` | different values in the column, NULL not included |

```sql
SELECT COUNT(*) AS users,
       COUNT(email) AS with_email,
       COUNT(DISTINCT home_city) AS cities
FROM users;
```

```text
┌───────┬────────────┬────────┐
│ users │ with_email │ cities │
│ int64 │   int64    │ int64  │
├───────┼────────────┼────────┤
│    40 │         34 │      7 │
└───────┴────────────┴────────┘
```

- `users`: the table has 40 rows.
- `with_email`: 34 of them have an email. The other 6 are NULL and are skipped.
- `cities`: the users name 7 different home cities. A city that many users share counts once. An unknown city (NULL) does not count at all.

## AVG skips NULL

A booking's `rating` is NULL when the guest gave none. Take six bookings:

```sql
SELECT id, rating
FROM bookings
WHERE id BETWEEN 99 AND 104
ORDER BY id;
```

```text
┌───────┬────────┐
│  id   │ rating │
│ int32 │ int32  │
├───────┼────────┤
│    99 │      4 │
│   100 │      5 │
│   101 │      1 │
│   102 │      5 │
│   103 │   NULL │
│   104 │   NULL │
└───────┴────────┘
```

![Six bookings with ratings 4, 5, 1, 5, NULL, NULL. COUNT(*) covers all six rows and is 6. COUNT(rating) covers the four numbers and is 4. AVG is 15 divided by 4, which is 3.75.](../../images/stage3/aggregates/01_three_counts.png)

```sql
SELECT COUNT(*) AS bookings,
       COUNT(rating) AS rated,
       SUM(rating) AS total,
       AVG(rating) AS average
FROM bookings
WHERE id BETWEEN 99 AND 104;
```

```text
┌──────────┬───────┬────────┬─────────┐
│ bookings │ rated │ total  │ average │
│  int64   │ int64 │ int128 │ double  │
├──────────┼───────┼────────┼─────────┤
│        6 │     4 │     15 │    3.75 │
└──────────┴───────┴────────┴─────────┘
```

`AVG` divides by the number of ratings (4), not by the number of bookings (6): 15 / 4 = 3.75. A missing rating is not a zero.

## When there are no rows

Hai Phong is city 7. It has no listings. Ask for totals anyway:

```sql
SELECT COUNT(*) AS listings,
       SUM(max_guests) AS guest_places
FROM listings
WHERE city_id = 7;
```

```text
┌──────────┬──────────────┐
│ listings │ guest_places │
│  int64   │    int128    │
├──────────┼──────────────┤
│        0 │         NULL │
└──────────┴──────────────┘
```

You still get one row. `COUNT` of nothing is 0. `SUM` of nothing is NULL, and so are `AVG`, `MIN` and `MAX`.

If a report needs 0 there, use `COALESCE(SUM(max_guests), 0)`.

## ROUND

`ROUND(x, 2)` keeps two decimals.

```sql
SELECT AVG(price_per_night) AS average,
       ROUND(AVG(price_per_night), 2) AS rounded
FROM listings;
```

```text
┌────────────────────┬─────────┐
│      average       │ rounded │
│       double       │ double  │
├────────────────────┼─────────┤
│ 58.270833333333336 │   58.27 │
└────────────────────┴─────────┘
```

Round at the end, around the finished number. If you round first and then add or divide, the small errors add up.

## Common mistakes

- Reading `COUNT(column)` as the number of rows. It skips NULL. Use `COUNT(*)` for rows.
- Expecting `COUNT(DISTINCT column)` to count NULL as a value. It does not.
- Writing `AVG(COALESCE(rating, 0))`. That turns "no rating" into a rating of 0 and pulls the average down.

Press `n` to move on.
